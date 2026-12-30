"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Clock,
  GripVertical,
  MessageSquare,
  Phone,
} from "lucide-react";
import { moveLeadStatus } from "@/actions/admin-leads";
import { formatDateTime } from "@/lib/admin";
import {
  BOARD_STATUSES,
  LEAD_STATUS_LABELS,
  isFollowUpOverdue,
} from "@/lib/leads";
import { cn } from "@/lib/utils";
import type { Lead, LeadPriority, LeadStatus } from "@/lib/types";
import { StatusBadge } from "@/components/admin/status-badge";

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

function SelectStatus({
  lead,
  disabled,
  onMove,
}: {
  lead: Lead;
  disabled: boolean;
  onMove: (lead: Lead, status: LeadStatus) => void;
}) {
  return (
    <select
      id={`move-${lead.id}`}
      aria-label={`Move ${lead.name} to status`}
      value={lead.status}
      disabled={disabled}
      onChange={(event) => onMove(lead, event.target.value as LeadStatus)}
      className="h-7 w-full rounded-md border border-border bg-background px-2 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-60"
    >
      {BOARD_STATUSES.map((status) => (
        <option key={status} value={status}>
          {LEAD_STATUS_LABELS[status]}
        </option>
      ))}
    </select>
  );
}

function LeadCard({
  lead,
  pending,
  onMove,
}: {
  lead: Lead;
  pending: boolean;
  onMove: (lead: Lead, status: LeadStatus) => void;
}) {
  const overdue = isFollowUpOverdue(lead.followUpAt, lead.status);
  const interest = detailText(lead, "interest");
  const company = detailText(lead, "company");
  const tags = (lead.tags ?? []).slice(0, 2);

  return (
    <article
      draggable={!pending}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", lead.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      aria-busy={pending}
      className={cn(
        "group rounded-xl border border-border bg-card p-3 shadow-[0_1px_2px_rgba(18,51,44,0.05)] transition-opacity",
        pending && "opacity-60",
      )}
    >
      <div className="flex items-start gap-2">
        <GripVertical
          aria-hidden
          className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/50"
        />
        <div className="min-w-0 flex-1">
          <Link
            href={`/admin/leads/${lead.id}`}
            className="block truncate text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            {lead.name}
          </Link>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {lead.leadType?.name ?? "Lead"}
            {interest ? ` · ${interest}` : ""}
          </p>
        </div>
        <span
          className={`inline-flex h-5 shrink-0 items-center rounded-full px-2 text-[10px] font-semibold uppercase tracking-wide ${PRIORITY_STYLE[lead.priority] ?? PRIORITY_STYLE.NORMAL}`}
        >
          {lead.priority}
        </span>
      </div>

      {company ? (
        <p className="mt-2 truncate text-xs text-foreground/75">{company}</p>
      ) : null}

      {tags.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-2.5 space-y-1 text-xs text-muted-foreground">
        {lead.owner ? (
          <p className="truncate">Owner: {lead.owner.name}</p>
        ) : (
          <p>Owner: Unassigned</p>
        )}
        {lead.followUpAt ? (
          <p
            className={cn(
              "flex items-center gap-1",
              overdue && "font-medium text-destructive",
            )}
          >
            <Clock aria-hidden className="size-3" />
            {formatDateTime(lead.followUpAt)}
            {overdue ? " · overdue" : ""}
          </p>
        ) : null}
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 text-muted-foreground">
        {lead.whatsapp ? (
          <a
            href={`https://wa.me/${lead.whatsapp.replace(/\D/g, "").replace(/^0/, "62")}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`WhatsApp ${lead.name}`}
            className="grid size-7 place-items-center rounded-full border border-border transition-colors hover:border-brand/50 hover:text-foreground"
          >
            <Phone aria-hidden className="size-3.5" />
          </a>
        ) : null}
        <Link
          href={`/admin/leads/${lead.id}`}
          aria-label={`Open ${lead.name}`}
          className="grid size-7 place-items-center rounded-full border border-border transition-colors hover:border-brand/50 hover:text-foreground"
        >
          <MessageSquare aria-hidden className="size-3.5" />
        </Link>
        <span className="ml-auto shrink-0 text-[10px]">
          {formatDateTime(lead.createdAt)}
        </span>
      </div>

      <div className="mt-2.5 border-t border-border/60 pt-2">
        <SelectStatus lead={lead} disabled={pending} onMove={onMove} />
      </div>
    </article>
  );
}

export function LeadBoard({
  initialLeads,
  view,
}: {
  initialLeads: Lead[];
  view: "board" | "overdue";
}) {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<LeadStatus | null>(null);

  async function move(lead: Lead, status: LeadStatus) {
    if (status === lead.status || pendingId) return;
    setError(null);
    setPendingId(lead.id);
    const previous = leads;
    setLeads((current) =>
      current.map((item) =>
        item.id === lead.id ? { ...item, status } : item,
      ),
    );
    const result = await moveLeadStatus(lead.id, status);
    setPendingId(null);
    if (result.error) {
      setLeads(previous);
      setError(result.error);
      return;
    }
    router.refresh();
  }

  const overdue = leads
    .filter((lead) => isFollowUpOverdue(lead.followUpAt, lead.status))
    .sort(
      (a, b) =>
        new Date(a.followUpAt ?? 0).getTime() - new Date(b.followUpAt ?? 0).getTime(),
    );

  return (
    <div>
      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      {view === "overdue" ? (
        <section aria-label="Overdue follow-ups">
          {overdue.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
              No overdue follow-ups. Leads with a past follow-up date and an active
              status will appear here.
            </p>
          ) : (
            <ul className="space-y-3">
              {overdue.map((lead) => (
                <li
                  key={lead.id}
                  className="rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(18,51,44,0.04)]"
                >
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/admin/leads/${lead.id}`}
                          className="font-semibold text-foreground hover:text-primary"
                        >
                          {lead.name}
                        </Link>
                        <StatusBadge status={lead.status} />
                        <span
                          className={`inline-flex h-5 items-center rounded-full px-2 text-[10px] font-semibold uppercase tracking-wide ${PRIORITY_STYLE[lead.priority] ?? PRIORITY_STYLE.NORMAL}`}
                        >
                          {lead.priority}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {lead.leadType?.name ?? "Lead"}
                        {lead.owner ? ` · owner ${lead.owner.name}` : " · unassigned"}
                        {lead.followUpAt
                          ? ` · follow-up ${formatDateTime(lead.followUpAt)}`
                          : ""}
                      </p>
                    </div>
                    <div className="w-full sm:w-44">
                      <SelectStatus
                        lead={lead}
                        disabled={pendingId === lead.id}
                        onMove={move}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <>
          {overdue.length > 0 ? (
            <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-2.5 text-sm text-destructive">
              <AlertTriangle aria-hidden className="size-4 shrink-0" />
              <span>
                {overdue.length} overdue follow-up{overdue.length === 1 ? "" : "s"}
              </span>
              <Link
                href="/admin/leads/board?view=overdue"
                className="font-semibold underline underline-offset-2"
              >
                View overdue
              </Link>
            </div>
          ) : null}

          <div
            className="flex gap-4 overflow-x-auto pb-4"
            aria-label="Lead pipeline board"
          >
            {BOARD_STATUSES.map((status) => {
              const columnLeads = leads.filter((lead) => lead.status === status);
              return (
                <section
                  key={status}
                  aria-label={`${LEAD_STATUS_LABELS[status]} column`}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                    setDragOver(status);
                  }}
                  onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                      setDragOver((current) => (current === status ? null : current));
                    }
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    setDragOver(null);
                    const leadId = event.dataTransfer.getData("text/plain");
                    const lead = leads.find((item) => item.id === leadId);
                    if (lead) void move(lead, status);
                  }}
                  className={cn(
                    "w-[280px] shrink-0 rounded-2xl border border-border bg-muted/30 p-2.5 transition-colors",
                    dragOver === status && "border-brand/60 bg-brand/5",
                  )}
                >
                  <header className="flex items-center justify-between gap-2 px-1 pb-2.5">
                    <StatusBadge status={status} />
                    <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                      {columnLeads.length}
                    </span>
                  </header>
                  <div className="space-y-2.5">
                    {columnLeads.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-border/70 px-3 py-6 text-center text-xs text-muted-foreground">
                        No leads
                      </p>
                    ) : (
                      columnLeads.map((lead) => (
                        <LeadCard
                          key={lead.id}
                          lead={lead}
                          pending={pendingId === lead.id}
                          onMove={move}
                        />
                      ))
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
