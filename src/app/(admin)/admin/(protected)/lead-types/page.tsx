import type { Metadata } from "next";
import Link from "next/link";
import { apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { brandLabel } from "@/lib/product-brand";
import type { LeadType } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";
import { DeleteLeadTypeButton } from "@/components/admin/delete-lead-type-button";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Lead types",
};

export default async function AdminLeadTypesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const sp = await searchParams;
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";
  const query = new URLSearchParams({ limit: "100" });
  if (isSuperAdmin) query.set("all", "true");
  const { items: leadTypes } = await apiFetchList<LeadType>(
    `/admin/lead-types?${query.toString()}`,
  );

  const newBtn = (
    <Button asChild size="sm" className="h-9 rounded-full px-4">
      <Link href="/admin/lead-types/new">New lead type</Link>
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="Lead types"
        description="Contact-form variants and their fields. Active types appear on the public contact form and are validated on submit; codes are unique and immutable."
        action={newBtn}
      />

      {sp.saved === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Saved. Public contact forms now use the updated lead types.
        </p>
      )}

      {leadTypes.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No lead types yet"
            description="Create the first contact form variant to start accepting tailored enquiries."
            action={newBtn}
          />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Scope</TableHead>
                <TableHead>Fields</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leadTypes.map((type) => {
                const editable = isSuperAdmin || type.productId !== null;
                const fields = type.fieldSchema?.fields ?? [];
                return (
                  <TableRow key={type.id}>
                    <TableCell className="font-mono text-xs text-foreground/80">
                      {type.code}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/admin/lead-types/${type.id}`}
                        className="font-medium transition-colors hover:text-primary"
                      >
                        {type.name}
                      </Link>
                      {type.description ? (
                        <div className="mt-0.5 max-w-xs truncate text-xs text-muted-foreground">
                          {type.description}
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-sm">
                      {type.product ? (
                        brandLabel(type.product)
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                          Global
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">{fields.length}</span>{" "}
                      field{fields.length === 1 ? "" : "s"}
                      {fields.length > 0 ? (
                        <div className="mt-0.5 max-w-[16rem] truncate text-xs">
                          {fields.map((field) => field.key).join(", ")}
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {String(type.sortOrder).padStart(2, "0")}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={type.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-full px-3.5"
                        >
                          <Link href={`/admin/lead-types/${type.id}`}>
                            {editable ? "Edit" : "View"}
                          </Link>
                        </Button>
                        {editable ? (
                          <DeleteLeadTypeButton id={type.id} itemName={type.name} />
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
