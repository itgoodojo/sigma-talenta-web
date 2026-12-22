import type { Metadata } from "next";
import Link from "next/link";
import { apiFetchList } from "@/lib/api";
import { formatDateTime } from "@/lib/admin";
import type { Lead } from "@/lib/types";
import { Button } from "@/components/ui/button";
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
import { NativeSelect, controlClass } from "@/components/admin/form-controls";

export const metadata: Metadata = {
  title: "Leads",
};

const STATUS_OPTIONS = ["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"] as const;

function detailText(lead: Lead, key: string): string {
  const value = lead.details?.[key];
  return typeof value === "string" ? value : "";
}

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    status?: string;
    search?: string;
    saved?: string;
    deleted?: string;
  }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const search = sp.search?.trim() ?? "";
  const status = (STATUS_OPTIONS as readonly string[]).includes(sp.status ?? "")
    ? sp.status
    : undefined;

  const query = new URLSearchParams({ page: String(page), limit: "20" });
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  const { items: leads, meta } = await apiFetchList<Lead>(
    `/admin/leads?${query.toString()}`,
  );
  const filtered = Boolean(search || status);

  return (
    <div>
      <PageHeader
        title="Leads"
        description="Messages sent from the contact form on sigma-talenta.com. Contact details are private to the group team."
      />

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
        className="mt-6 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(18,51,44,0.04)] sm:flex-row sm:items-center"
      >
        <input
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Search name, email, or WhatsApp…"
          aria-label="Search leads"
          className={`${controlClass} sm:flex-1`}
        />
        <NativeSelect
          name="status"
          defaultValue={status ?? ""}
          aria-label="Filter by status"
          className="sm:w-44"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </NativeSelect>
        <Button type="submit" size="sm" className="h-9 rounded-full px-4">
          Filter
        </Button>
        {filtered ? (
          <Button asChild variant="ghost" size="sm" className="h-9 rounded-full px-3">
            <Link href="/admin/leads">Clear</Link>
          </Button>
        ) : null}
      </form>

      {leads.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title={filtered ? "No results" : "No leads yet"}
            description={
              filtered
                ? "No messages match your search or filter."
                : "Messages from the contact form will appear here as soon as visitors send them."
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>From</TableHead>
                  <TableHead>Topic</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map((lead) => (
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
                    <TableCell className="text-sm text-muted-foreground">
                      {lead.leadType?.name ?? "—"}
                      {detailText(lead, "interest")
                        ? ` · ${detailText(lead, "interest")}`
                        : ""}
                      {detailText(lead, "company") ? (
                        <div className="text-xs">{detailText(lead, "company")}</div>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={lead.status} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDateTime(lead.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full px-3.5"
                      >
                        <Link href={`/admin/leads/${lead.id}`}>Open</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <SimplePagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 1}
            total={meta?.total ?? null}
            basePath="/admin/leads"
            params={{ search: search || undefined, status }}
          />
        </>
      )}
    </div>
  );
}
