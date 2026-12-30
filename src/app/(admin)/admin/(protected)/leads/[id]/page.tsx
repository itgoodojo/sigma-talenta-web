import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  UserRound,
} from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api";
import { formatDateTime } from "@/lib/admin";
import { getSession } from "@/lib/auth";
import type { Lead, LeadOwnerRef, LeadPriority } from "@/lib/types";
import { deleteLead } from "@/actions/admin-leads";
import { LeadStatusForm } from "@/components/admin/lead-status-form";
import { LeadActivityForm } from "@/components/admin/lead-activity-form";
import { LeadQuickActions } from "@/components/admin/lead-quick-actions";
import { LeadTimeline } from "@/components/admin/lead-timeline";
import { StatusBadge } from "@/components/admin/status-badge";
import { DeleteButton } from "@/components/admin/delete-button";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Lead",
};

const PRIORITY_STYLE: Record<LeadPriority, string> = {
  LOW: "bg-muted text-muted-foreground",
  NORMAL: "bg-muted text-foreground/75",
  HIGH: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
  URGENT: "bg-destructive/10 text-destructive",
};

function waLink(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const intl = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${intl}`;
}

export default async function AdminLeadDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;

  let lead: Lead;
  try {
    lead = await apiFetch<Lead>(`/admin/leads/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && e.status === 404) notFound();
    throw e;
  }
  const user = await getSession();
  const owners = await apiFetch<LeadOwnerRef[]>("/admin/leads/assignable-owners").catch(
    () => [] as LeadOwnerRef[],
  );
  const details = Object.entries(lead.details ?? {}).filter(
    ([, value]) => value !== null && value !== undefined && value !== "",
  );
  const tracking = Object.entries(lead.tracking ?? {}).filter(
    ([, value]) => typeof value === "string" && value.trim() !== "",
  );
  const activities = lead.activities ?? [];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/admin/leads"
          aria-label="Back to leads"
          className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-brand/50 hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-secondary">
            {lead.name}
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {lead.leadType?.name ?? "Lead"} · received {formatDateTime(lead.createdAt)}
            {lead.owner ? ` · owner ${lead.owner.name}` : " · unassigned"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex h-5 items-center rounded-full px-2 text-[11px] font-semibold uppercase tracking-wide ${PRIORITY_STYLE[lead.priority] ?? PRIORITY_STYLE.NORMAL}`}
          >
            {lead.priority}
          </span>
          <StatusBadge status={lead.status} />
        </div>
      </div>

      {sp.saved === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Saved.
        </p>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="min-w-0 space-y-5">
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="font-heading text-base font-semibold text-ink">Contact</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Email</dt>
                  <dd>
                    {lead.email ? (
                      <a
                        href={`mailto:${lead.email}`}
                        className="break-all font-medium text-foreground hover:text-brand-deep"
                      >
                        {lead.email}
                      </a>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
                <div>
                  <dt className="text-xs text-muted-foreground">WhatsApp</dt>
                  <dd>
                    <a
                      href={waLink(lead.whatsapp)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-foreground hover:text-brand-deep"
                    >
                      {lead.whatsapp}
                    </a>
                  </dd>
                </div>
              </div>

              {details.length > 0 && (
                <div className="border-t border-border/70 pt-3">
                  <dt className="text-xs text-muted-foreground">Form answers</dt>
                  <dd className="mt-2 grid gap-2">
                    {details.map(([key, value]) => (
                      <div key={key} className="flex gap-2 text-sm">
                        <span className="w-28 shrink-0 font-mono text-xs uppercase tracking-wide text-muted-foreground">
                          {key}
                        </span>
                        <span className="min-w-0 break-words text-foreground">
                          {Array.isArray(value) ? value.join(", ") : String(value)}
                        </span>
                      </div>
                    ))}
                  </dd>
                </div>
              )}

              {tracking.length > 0 && (
                <div className="border-t border-border/70 pt-3">
                  <dt className="text-xs text-muted-foreground">Campaign / UTM</dt>
                  <dd className="mt-2 grid gap-2">
                    {tracking.map(([key, value]) => (
                      <div key={key} className="flex gap-2 text-sm">
                        <span className="w-28 shrink-0 font-mono text-xs uppercase tracking-wide text-muted-foreground">
                          utm_{key}
                        </span>
                        <span className="min-w-0 break-all text-foreground">
                          {String(value)}
                        </span>
                      </div>
                    ))}
                  </dd>
                </div>
              )}

              <div className="grid gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground sm:grid-cols-2">
                <div className="flex items-center gap-1.5">
                  <Clock aria-hidden className="size-3.5" />
                  First response:{" "}
                  <span className="text-foreground/80">
                    {formatDateTime(lead.firstResponseAt)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock aria-hidden className="size-3.5" />
                  Last contacted:{" "}
                  <span className="text-foreground/80">
                    {formatDateTime(lead.lastContactedAt)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock aria-hidden className="size-3.5" />
                  Follow-up:{" "}
                  <span className="text-foreground/80">
                    {formatDateTime(lead.followUpAt)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <UserRound aria-hidden className="size-3.5" />
                  Consent:{" "}
                  <span className="text-foreground/80">
                    {lead.consentAt ? formatDateTime(lead.consentAt) : "—"}
                  </span>
                </div>
              </div>

              {lead.sourceUrl && (
                <div className="border-t border-border/70 pt-3">
                  <dt className="text-xs text-muted-foreground">Sent from</dt>
                  <dd className="break-all text-xs text-muted-foreground">{lead.sourceUrl}</dd>
                </div>
              )}
            </dl>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-ink">
              <MessageSquare aria-hidden className="size-4 text-brand" />
              Message
            </h2>
            <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-foreground/80">
              {lead.message || "—"}
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-base font-semibold text-ink">
                Activity timeline
              </h2>
              <span className="text-xs text-muted-foreground">
                {activities.length} {activities.length === 1 ? "entry" : "entries"}
              </span>
            </div>
            <div className="mt-4">
              <LeadActivityForm leadId={lead.id} />
            </div>
            <div className="mt-4">
              <LeadTimeline activities={activities} />
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-5">
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="font-heading text-base font-semibold text-ink">Follow-up</h2>
            <div className="mt-4">
              <LeadStatusForm lead={lead} owners={owners} />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="font-heading text-base font-semibold text-ink">Quick actions</h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Open WhatsApp/email with a ready message, or copy the template.
            </p>
            <div className="mt-4">
              <LeadQuickActions lead={lead} />
            </div>
          </section>

          {user?.role === "SUPER_ADMIN" ? (
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h2 className="font-heading text-base font-semibold text-ink">Danger zone</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Deleting removes the lead permanently. Product admins can mark it as SPAM instead.
              </p>
              <div className="mt-4">
                <DeleteButton action={deleteLead.bind(null, lead.id)} itemName={lead.name} />
              </div>
            </section>
          ) : null}

          <Button asChild variant="outline" className="h-10 w-full rounded-full">
            <Link href="/admin/leads">Back to inbox</Link>
          </Button>
        </aside>
      </div>
    </div>
  );
}
