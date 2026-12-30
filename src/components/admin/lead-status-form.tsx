"use client";

import { useState } from "react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FormError, NativeSelect } from "@/components/admin/form-controls";
import { updateLead, type LeadFormState } from "@/actions/admin-leads";
import type { Lead, LeadOwnerRef, LeadPriority, LeadStatus } from "@/lib/types";

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: "NEW", label: "New" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "QUALIFIED", label: "Qualified" },
  { value: "PROPOSAL", label: "Proposal" },
  { value: "CLOSED", label: "Closed (won)" },
  { value: "LOST", label: "Lost" },
  { value: "SPAM", label: "Spam" },
];

const PRIORITY_OPTIONS: { value: LeadPriority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "NORMAL", label: "Normal" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

/** Render an ISO instant as a WIB (UTC+7) datetime-local value deterministically. */
function toWibInputValue(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${wib.getUTCFullYear()}-${pad(wib.getUTCMonth() + 1)}-${pad(wib.getUTCDate())}T${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())}`;
}

/** Treat a datetime-local value as WIB and return its UTC ISO string. */
function fromWibInputValue(local: string): string {
  if (!local) return "";
  const date = new Date(`${local}:00+07:00`);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

export function LeadStatusForm({
  lead,
  owners,
}: {
  lead: Lead;
  owners: LeadOwnerRef[];
}) {
  const [state, action, pending] = useActionState<LeadFormState, FormData>(
    updateLead.bind(null, lead.id),
    {},
  );
  const [localFollowUp, setLocalFollowUp] = useState(() =>
    toWibInputValue(lead.followUpAt),
  );
  const followUpIso = fromWibInputValue(localFollowUp);

  const ownerOptions = lead.owner
    ? owners.some((owner) => owner.id === lead.owner?.id)
      ? owners
      : [lead.owner, ...owners]
    : owners;

  return (
    <form action={action} className="space-y-4">
      <Field label="Status" htmlFor="lead-status">
        <NativeSelect id="lead-status" name="status" defaultValue={lead.status}>
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Owner" htmlFor="lead-owner">
          <NativeSelect id="lead-owner" name="ownerId" defaultValue={lead.ownerId ?? ""}>
            <option value="">Unassigned</option>
            {ownerOptions.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Priority" htmlFor="lead-priority">
          <NativeSelect id="lead-priority" name="priority" defaultValue={lead.priority}>
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>

      <Field label="Tags" htmlFor="lead-tags" hint="Comma separated, max 20 tags.">
        <Input
          id="lead-tags"
          name="tags"
          defaultValue={(lead.tags ?? []).join(", ")}
          maxLength={800}
          placeholder="enterprise, payroll"
          className="h-9 rounded-lg"
        />
      </Field>

      <Field
        label="Follow-up at (WIB)"
        htmlFor="lead-follow-up"
        hint="Asia/Jakarta time (UTC+7). Leave empty to clear."
      >
        <Input
          id="lead-follow-up"
          type="datetime-local"
          value={localFollowUp}
          onChange={(event) => setLocalFollowUp(event.target.value)}
          className="h-9 rounded-lg"
        />
        <input type="hidden" name="followUpAt" value={followUpIso} />
      </Field>

      <Field
        label="Add note (optional)"
        htmlFor="lead-note"
        hint="Appended to the activity timeline; never shown to the visitor."
      >
        <Textarea
          id="lead-note"
          name="note"
          rows={3}
          maxLength={5000}
          className="min-h-20 rounded-lg"
          placeholder="Follow-up note…"
        />
      </Field>

      {state.error && <FormError message={state.error} />}
      <Button
        type="submit"
        disabled={pending}
        className="h-10 w-full rounded-full px-6 text-sm font-semibold"
      >
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
