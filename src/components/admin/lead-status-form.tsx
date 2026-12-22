"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Field, FormError, NativeSelect } from "@/components/admin/form-controls";
import { updateLead, type LeadFormState } from "@/actions/admin-leads";
import type { Lead } from "@/lib/types";

const STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"] as const;

export function LeadStatusForm({ lead }: { lead: Lead }) {
  const [state, action, pending] = useActionState<LeadFormState, FormData>(
    updateLead.bind(null, lead.id),
    {},
  );

  return (
    <form action={action} className="space-y-4">
      <Field label="Status" htmlFor="status">
        <NativeSelect id="status" name="status" defaultValue={lead.status}>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Admin note" htmlFor="adminNote">
        <Textarea
          id="adminNote"
          name="adminNote"
          className="min-h-24 rounded-lg"
          defaultValue={lead.adminNote ?? ""}
          placeholder="Internal follow-up notes — never shown to the visitor."
        />
      </Field>
      {state.error && <FormError message={state.error} />}
      <Button type="submit" disabled={pending} className="h-10 rounded-full px-6 text-sm font-semibold">
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
