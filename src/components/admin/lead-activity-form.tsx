"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Field, FormError, NativeSelect } from "@/components/admin/form-controls";
import { addLeadActivity, type LeadActivityState } from "@/actions/admin-leads";

const TYPES = [
  { value: "NOTE", label: "Note" },
  { value: "CALL", label: "Call" },
  { value: "EMAIL", label: "Email" },
  { value: "WHATSAPP", label: "WhatsApp" },
  { value: "TASK", label: "Task / follow-up" },
] as const;

export function LeadActivityForm({ leadId }: { leadId: string }) {
  const [state, action, pending] = useActionState<LeadActivityState, FormData>(
    addLeadActivity.bind(null, leadId),
    {},
  );

  return (
    <form action={action} className="rounded-xl border border-border bg-muted/30 p-3">
      <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
        <Field label="Type" htmlFor="activity-type">
          <NativeSelect id="activity-type" name="type" defaultValue="NOTE">
            {TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Activity" htmlFor="activity-body">
          <Textarea
            id="activity-body"
            name="body"
            rows={2}
            required
            maxLength={5000}
            placeholder="Log a call, email, WhatsApp message, or internal note…"
            className="min-h-16 rounded-lg"
          />
        </Field>
      </div>
      {state.error && (
        <div className="mt-2">
          <FormError message={state.error} />
        </div>
      )}
      <div className="mt-3 flex justify-end">
        <Button
          type="submit"
          size="sm"
          disabled={pending}
          className="h-9 rounded-full px-4"
        >
          {pending ? "Adding…" : "Add activity"}
        </Button>
      </div>
    </form>
  );
}
