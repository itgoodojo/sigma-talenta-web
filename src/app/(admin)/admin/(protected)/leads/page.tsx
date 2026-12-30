import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { apiFetch, apiFetchList } from "@/lib/api";
import { formatDateTime } from "@/lib/admin";
import { getSession } from "@/lib/auth";
import type {
  Lead,
  LeadOwnerRef,
  LeadPriority,
  LeadStatus,
  LeadType,
  ProductRef,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/admin/status-badge";
import { SimplePagination } from "@/components/admin/simple-pagination";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { NativeSelect } from "@/components/admin/form-controls";
import { isFollowUpOverdue } from "@/lib/leads";

export const metadata: Metadata = {
  title: "Leads",
};

const STATUS_OPTIONS: LeadStatus[] = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL",
  "CLOSED",
  "LOST",
  "SPAM",
];
const PRIORITY_OPTIONS: LeadPriority[] = ["LOW", "NORMAL", "HIGH", "URGENT"];

const PRIORITY_STYLE: Record<LeadPriority, string> = {
  LOW: "bg-muted text-muted-foreground",
  NORMAL: "bg-muted text-foreground/75",
  HIGH: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
  URGENT: "bg-destructive/10 text-destructive",
};

function detailText(lead: Lead, key: string): string {
  const value = lead.details?.[key];
  return typeof value === "string" ? value : "";
}

function validDate(value: string | undefined): string | undefined {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}

function dayIso(value: string | undefined, endOfDay: boolean): string | null {
  if (!value) return null;
  const suffix = endOfDay ? "T23:59:59.999+07:00" : "T00:00:00+07:00";
  const date = new Date(`${value}${suffix}`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    status?: string;
    search?: string;
    priority?: string;
    ownerId?: string;
    type?: string;
    from?: string;
    to?: string;
    brand?: string;
    saved?: string;
    deleted?: string;
  }>;
}) {
  const sp = await searchParams;
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";

  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const search = sp.search?.trim() ?? "";
  const status = STATUS_OPTIONS.includes(sp.status as LeadStatus)
    ? (sp.status as LeadStatus)
    : undefined;
  const priority = PRIORITY_OPTIONS.includes(sp.priority as LeadPriority)
    ? (sp.priority as LeadPriority)
    : undefined;
  const ownerId = sp.ownerId?.trim() || undefined;
  const leadTypeCode = sp.type?.trim() || undefined;
  const from = validDate(sp.from);
  const to = validDate(sp.to);
  const brand = isSuperAdmin ? sp.brand?.trim() || undefined : undefined;

  const dateFrom = dayIso(from, false);
  const dateTo = dayIso(to, true);

  const query = new URLSearchParams({ page: String(page), limit: "20" });
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  if (priority) query.set("priority", priority);
  if (ownerId) query.set("ownerId", ownerId);
  if (leadTypeCode) query.set("leadTypeCode", leadTypeCode);
  if (dateFrom) query.set("dateFrom", dateFrom);
  if (dateTo) query.set("dateTo", dateTo);
  if (isSuperAdmin) {
    if (brand) query.set("productId", brand);
    else query.set("all", "true");
  }

  const [owners, typesResult, productsResult] = await Promise.all([
    apiFetch<LeadOwnerRef[]>("/admin/leads/assignable-owners").catch(
      () => [] as LeadOwnerRef[],
    ),
    apiFetchList<LeadType>("/admin/lead-types?limit=100").catch(() => ({
      items: [] as LeadType[],
      meta: null,
    })),
    isSuperAdmin
      ? apiFetchList<ProductRef>("/admin/products?limit=50").catch(() => ({
          items: [] as ProductRef[],
          meta: null,
        }))
      : Promise.resolve({ items: [] as ProductRef[], meta: null }),
  ]);
  const leadTypes = typesResult.items;
  const products = productsResult.items;

  const { items: leads, meta } = await apiFetchList<Lead>(
    `/admin/leads?${query.toString()}`,
  );
  const filtered = Boolean(
    search || status || priority || ownerId || leadTypeCode || dateFrom || dateTo || brand,
  );

  const exportQuery = new URLSearchParams();
  if (search) exportQuery.set("search", search);
  if (status) exportQuery.set("status", status);
  if (priority) exportQuery.set("priority", priority);
  if (ownerId) exportQuery.set("ownerId", ownerId);
  if (leadTypeCode) exportQuery.set("leadTypeCode", leadTypeCode);
  if (dateFrom) exportQuery.set("dateFrom", dateFrom);
  if (dateTo) exportQuery.set("dateTo", dateTo);
  if (isSuperAdmin) {
    if (brand) exportQuery.set("productId", brand);
    else exportQuery.set("all", "true");
  }
  const exportHref = `/admin/leads/export${exportQuery.size ? `?${exportQuery.toString()}` : ""}`;

  return (
    <div>
      <PageHeader
        title="Leads"
        description="Contact-form messages and leads with ownership, priority, and follow-up tracking. Contact details are private to the group team."
      />

      {sp.saved === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Changes saved.
        </p>
      )}
      {sp.deleted === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground"
        >
          Lead deleted.
        </p>
      )}

      <form
        method="get"
        action="/admin/leads"
        className="mt-6 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(18,51,44,0.04)] sm:grid-cols-2 lg:grid-cols-4"
      >
        <Input
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Search name, email, WhatsApp, message…"
          aria-label="Search leads"
          className="h-9 rounded-lg sm:col-span-2"
        />
        <NativeSelect name="status" defaultValue={status ?? ""} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect name="priority" defaultValue={priority ?? ""} aria-label="Filter by priority">
          <option value="">All priorities</option>
          {PRIORITY_OPTIONS.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect name="ownerId" defaultValue={ownerId ?? ""} aria-label="Filter by owner">
          <option value="">All owners</option>
          {owners.map((owner) => (
            <option key={owner.id} value={owner.id}>
              {owner.name}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect name="type" defaultValue={leadTypeCode ?? ""} aria-label="Filter by lead type">
          <option value="">All lead types</option>
          {leadTypes.map((type) => (
            <option key={type.id} value={type.code}>
              {type.name}
            </option>
          ))}
        </NativeSelect>
        {isSuperAdmin && products.length > 0 ? (
          <NativeSelect name="brand" defaultValue={brand ?? ""} aria-label="Filter by brand">
            <option value="">All brands</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </NativeSelect>
        ) : null}
        <div className="flex items-center gap-2">
          <Input
            type="date"
            name="from"
            defaultValue={from ?? ""}
            aria-label="Received from date"
            className="h-9 rounded-lg"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <Input
            type="date"
            name="to"
            defaultValue={to ?? ""}
            aria-label="Received until date"
            className="h-9 rounded-lg"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-4">
          <Button type="submit" size="sm" className="h-9 rounded-full px-4">
            Filter
          </Button>
          {filtered ? (
            <Button asChild variant="ghost" size="sm" className="h-9 rounded-full px-3">
              <Link href="/admin/leads">Clear</Link>
            </Button>
          ) : null}
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 rounded-full px-4"
          >
            <Link href="/admin/leads/board">Board</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 rounded-full px-4"
          >
            <Link href="/admin/leads/board?view=overdue">Overdue</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="ml-auto h-9 rounded-full px-4"
          >
            <a href={exportHref}>
              <Download aria-hidden className="size-4" />
              Export CSV
            </a>
          </Button>
        </div>
      </form>

      {leads.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title={filtered ? "No results" : "No leads yet"}
            description={
              filtered
                ? "No messages match your search or filters."
                : "Messages from the contact form will appear here as soon as visitors send them."
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
            <Table className="min-w-[960px] xl:min-w-0">
              <TableHeader>
                <TableRow>
                  <TableHead>From</TableHead>
                  <TableHead>Topic</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Follow-up</TableHead>
                  <TableHead>Received</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map((lead) => {
                  const interest = detailText(lead, "interest");
                  const company = detailText(lead, "company");
                  const followUp = lead.followUpAt ? new Date(lead.followUpAt) : null;
                  const overdue = isFollowUpOverdue(lead.followUpAt, lead.status);
                  return (
                    <TableRow key={lead.id}>
                      <TableCell>
                        <Link
                          href={`/admin/leads/${lead.id}`}
                          className="font-medium transition-colors hover:text-primary"
                        >
                          {lead.name}
                        </Link>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {[lead.email, lead.whatsapp].filter(Boolean).join(" · ")}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-normal text-sm text-muted-foreground">
                        {lead.leadType?.name ?? "—"}
                        {interest ? ` · ${interest}` : ""}
                        {company ? <div className="text-xs">{company}</div> : null}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={lead.status} />
                      </TableCell>
                      <TableCell className="text-sm">
                        {lead.owner ? (
                          <>
                            <div
                              className="max-w-[11rem] truncate font-medium text-foreground"
                              title={lead.owner.name}
                            >
                              {lead.owner.name}
                            </div>
                            <div
                              className="max-w-[11rem] truncate text-xs text-muted-foreground"
                              title={lead.owner.email}
                            >
                              {lead.owner.email}
                            </div>
                          </>
                        ) : (
                          <span className="text-muted-foreground">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex h-5 items-center rounded-full px-2 text-[11px] font-semibold uppercase tracking-wide ${PRIORITY_STYLE[lead.priority] ?? PRIORITY_STYLE.NORMAL}`}
                        >
                          {lead.priority}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-normal text-xs">
                        {followUp ? (
                          <>
                            <div className="text-muted-foreground">
                              {formatDateTime(lead.followUpAt)}
                            </div>
                            {overdue ? (
                              <div className="font-medium text-destructive">Overdue</div>
                            ) : null}
                          </>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {formatDateTime(lead.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <SimplePagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 1}
            total={meta?.total ?? null}
            basePath="/admin/leads"
            params={{
              search: search || undefined,
              status,
              priority,
              ownerId,
              type: leadTypeCode,
              from,
              to,
              brand,
            }}
          />
        </>
      )}
    </div>
  );
}
