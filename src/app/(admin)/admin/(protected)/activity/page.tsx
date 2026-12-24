import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { apiFetch, apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/admin";
import type { AuditLogEntry, ProductRef } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/admin/form-controls";
import { ActionBadge } from "@/components/admin/action-badge";
import { SimplePagination } from "@/components/admin/simple-pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Activity",
};

const PAGE_SIZE = 15;

const ACTIONS = [
  "LOGIN",
  "LOGIN_FAILED",
  "LOGOUT",
  "CREATE",
  "UPDATE",
  "DELETE",
  "PUBLISH",
  "UNPUBLISH",
  "PASSWORD_CHANGE",
  "PASSWORD_RESET",
  "PASSWORD_RESET_LINK",
  "USER_CREATE",
  "USER_UPDATE",
];

const ENTITIES = [
  "User",
  "Article",
  "Chapter",
  "Client",
  "TeamMember",
  "Lead",
  "LeadType",
  "Media",
  "Service",
  "Product",
  "LandingPage",
  "Industry",
  "Faq",
];

export default async function AdminActivityPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    action?: string;
    entity?: string;
    productId?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  const isSuper = session.role === "SUPER_ADMIN";

  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const productFilter = isSuper ? sp.productId : undefined;
  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (sp.action) query.set("action", sp.action);
  if (sp.entity) query.set("entity", sp.entity);
  if (productFilter) query.set("productId", productFilter);
  if (sp.from) query.set("from", sp.from);
  if (sp.to) {
    query.set("to", sp.to.length === 10 ? `${sp.to}T23:59:59.999Z` : sp.to);
  }

  const [{ items: logs, meta }, products] = await Promise.all([
    apiFetchList<AuditLogEntry>(`/admin/audit-logs?${query.toString()}`),
    isSuper
      ? apiFetch<ProductRef[]>("/admin/products").catch(() => [] as ProductRef[])
      : Promise.resolve([] as ProductRef[]),
  ]);
  const totalPages = meta?.totalPages ?? 1;
  const hasFilters = Boolean(
    sp.action || sp.entity || productFilter || sp.from || sp.to,
  );

  return (
    <div>
      <PageHeader
        title="Activity"
        description={
          isSuper
            ? "Audit trail across all brands: sign-ins, content changes, password events, and admin management."
            : "Audit trail for your brand: sign-ins, content changes, password events, and admin management."
        }
      />

      <form
        method="get"
        action="/admin/activity"
        className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-4"
      >
        <div className="space-y-1.5">
          <Label htmlFor="activity-action" className="text-xs">
            Action
          </Label>
          <NativeSelect
            id="activity-action"
            name="action"
            defaultValue={sp.action ?? ""}
            className="h-9 w-44 bg-background"
          >
            <option value="">All actions</option>
            {ACTIONS.map((action) => (
              <option key={action} value={action}>
                {action.replace(/_/g, " ")}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="activity-entity" className="text-xs">
            Entity
          </Label>
          <NativeSelect
            id="activity-entity"
            name="entity"
            defaultValue={sp.entity ?? ""}
            className="h-9 w-40 bg-background"
          >
            <option value="">All entities</option>
            {ENTITIES.map((entity) => (
              <option key={entity} value={entity}>
                {entity}
              </option>
            ))}
          </NativeSelect>
        </div>
        {isSuper && (
          <div className="space-y-1.5">
            <Label htmlFor="activity-product" className="text-xs">
              Product
            </Label>
            <NativeSelect
              id="activity-product"
              name="productId"
              defaultValue={sp.productId ?? ""}
              className="h-9 w-56 bg-background"
            >
              <option value="">All products</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.code} — {product.name}
                </option>
              ))}
            </NativeSelect>
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="activity-from" className="text-xs">
            From
          </Label>
          <Input
            id="activity-from"
            name="from"
            type="date"
            defaultValue={sp.from ?? ""}
            className="h-9 w-40 rounded-lg bg-background"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="activity-to" className="text-xs">
            To
          </Label>
          <Input
            id="activity-to"
            name="to"
            type="date"
            defaultValue={sp.to ?? ""}
            className="h-9 w-40 rounded-lg bg-background"
          />
        </div>
        <Button type="submit" variant="outline" className="h-9 rounded-full px-4">
          Apply
        </Button>
        {hasFilters && (
          <Button asChild variant="ghost" className="h-9 rounded-full px-3">
            <Link href="/admin/activity">Reset</Link>
          </Button>
        )}
      </form>

      {logs.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No activity found"
            description={
              hasFilters
                ? "No audit entry matches these filters. Try resetting them."
                : "Activity appears here as soon as admins sign in or change content."
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>When</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDateTime(log.createdAt)}
                    </TableCell>
                    <TableCell className="text-sm">
                      {log.user ? (
                        <>
                          <div className="font-medium">{log.user.name}</div>
                          <div className="text-xs text-muted-foreground">{log.user.email}</div>
                        </>
                      ) : (
                        <span className="text-muted-foreground">System</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <ActionBadge action={log.action} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm">
                      {log.entity}
                      {log.entityId ? (
                        <span className="ml-2 font-mono text-[11px] text-muted-foreground">
                          {log.entityId.slice(0, 8)}…
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {log.product ? log.product.code : "—"}
                    </TableCell>
                    <TableCell className="max-w-56 text-xs text-muted-foreground">
                      {log.metadata && Object.keys(log.metadata).length > 0 ? (
                        <details>
                          <summary className="cursor-pointer text-xs font-medium text-foreground">
                            View
                          </summary>
                          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-muted/50 p-2 font-mono text-[11px]">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        </details>
                      ) : (
                        <span>—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <SimplePagination
            page={page}
            totalPages={totalPages}
            total={meta?.total}
            basePath="/admin/activity"
            params={{
              action: sp.action,
              entity: sp.entity,
              productId: productFilter,
              from: sp.from,
              to: sp.to,
            }}
          />
        </>
      )}
    </div>
  );
}
