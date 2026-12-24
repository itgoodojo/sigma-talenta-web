import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MessageSquare, Phone } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api";
import { formatDateTime } from "@/lib/admin";
import { getSession } from "@/lib/auth";
import type { Lead } from "@/lib/types";
import { deleteLead } from "@/actions/admin-leads";
import { LeadStatusForm } from "@/components/admin/lead-status-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { DeleteButton } from "@/components/admin/delete-button";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Lead",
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
  const details = Object.entries(lead.details ?? {}).filter(
    ([, value]) => value !== null && value !== undefined && value !== "",
  );

  return (
    <div className="mx-auto max-w-4xl">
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
          </p>
        </div>
        <StatusBadge status={lead.status} />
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
        <div className="space-y-5">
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
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/80">
              {lead.message || "—"}
            </p>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="font-heading text-base font-semibold text-ink">Follow-up</h2>
            <div className="mt-4">
              <LeadStatusForm lead={lead} />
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
