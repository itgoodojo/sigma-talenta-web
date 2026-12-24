import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { mediaUrl } from "@/lib/media";
import { BRAND_DOTS, brandLabel } from "@/lib/product-brand";
import type { Client, ProductRef } from "@/lib/types";
import { deleteClient } from "@/actions/clients";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DeleteButton } from "@/components/admin/delete-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Clients",
};

export default async function AdminClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string; brand?: string }>;
}) {
  const sp = await searchParams;
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";

  const { items: products } = await apiFetchList<ProductRef>("/admin/products?limit=50");
  const brandProducts = products.filter((p) => p.code !== "MAIN");

  const query = new URLSearchParams({ limit: "50" });
  if (isSuperAdmin) {
    if (sp.brand) query.set("productId", sp.brand);
    else query.set("all", "true");
    query.set("sort", "brand");
  }
  const { items: clients } = await apiFetchList<Client>(`/admin/clients?${query.toString()}`);

  const newBtn = (
    <Button asChild size="sm" className="h-9 rounded-full px-4">
      <Link href="/admin/clients/new">New client</Link>
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="Clients"
        description="Client logos shown on the sigma-talenta.com clients wall. Each client belongs to a brand; the homepage shows active clients from every brand."
        action={newBtn}
      />

      {sp.saved === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Saved. The public site has been revalidated.
        </p>
      )}
      {sp.deleted === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground"
        >
          Client deleted.
        </p>
      )}

      {isSuperAdmin && brandProducts.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Link
            href="/admin/clients"
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              !sp.brand
                ? "border-brand bg-brand text-primary-foreground"
                : "border-border text-foreground/75 hover:border-brand/50 hover:text-foreground",
            )}
          >
            All brands
          </Link>
          {brandProducts.map((product) => (
            <Link
              key={product.id}
              href={`/admin/clients?brand=${product.id}`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                sp.brand === product.id
                  ? "border-brand bg-brand text-primary-foreground"
                  : "border-border text-foreground/75 hover:border-brand/50 hover:text-foreground",
              )}
            >
              <span
                aria-hidden
                className={cn("size-1.5 rounded-full", BRAND_DOTS[product.code] ?? "bg-brand")}
              />
              {product.name.replace(/^Sigma Talenta /, "Sigma ")}
            </Link>
          ))}
        </div>
      )}

      {clients.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No clients yet"
            description="Add the first client logo — active clients appear on sigma-talenta.com right away."
            action={newBtn}
          />
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg border border-border bg-white p-1.5">
                        <Image
                          src={mediaUrl(client.logoUrl)}
                          alt=""
                          width={160}
                          height={48}
                          unoptimized
                          className="max-h-9 w-auto object-contain"
                        />
                      </span>
                      <Link
                        href={`/admin/clients/${client.id}`}
                        className="font-medium transition-colors hover:text-primary"
                      >
                        {client.name}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>
                    {client.product ? (
                      <span className="inline-flex items-center gap-1.5 text-sm text-foreground/75">
                        <span
                          aria-hidden
                          className={cn(
                            "size-1.5 rounded-full",
                            BRAND_DOTS[client.product.code] ?? "bg-brand",
                          )}
                        />
                        {brandLabel(client.product)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {String(client.sortOrder).padStart(2, "0")}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={client.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full px-3.5"
                      >
                        <Link href={`/admin/clients/${client.id}`}>Edit</Link>
                      </Button>
                      <DeleteButton
                        action={deleteClient.bind(null, client.id)}
                        itemName={client.name}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
