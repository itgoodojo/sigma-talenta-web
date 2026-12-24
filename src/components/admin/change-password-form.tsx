"use client";

import Link from "next/link";
import { useActionState } from "react";
import { changeOwnPassword, type PasswordFormState } from "@/actions/password";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FormError,
  FormGrid,
  FormSection,
} from "@/components/admin/form-controls";

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changeOwnPassword, {} as PasswordFormState);

  return (
    <form action={formAction} className="space-y-6">
      <FormSection
        title="Change your password"
        description="Enter your current password, then choose a new one (at least 8 characters). Changing it signs out your other sessions."
      >
        <Field label="Current password" htmlFor="currentPassword">
          <Input
            id="currentPassword"
            name="currentPassword"
            type="password"
            className="h-9 rounded-lg"
            autoComplete="current-password"
            required
          />
        </Field>
        <FormGrid>
          <Field label="New password" htmlFor="newPassword">
            <Input
              id="newPassword"
              name="newPassword"
              type="password"
              className="h-9 rounded-lg"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </Field>
          <Field label="Confirm new password" htmlFor="confirmPassword">
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              className="h-9 rounded-lg"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </Field>
        </FormGrid>
      </FormSection>

      {state.error ? <FormError message={state.error} /> : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-border/70 pt-5">
        <Button
          type="submit"
          disabled={pending}
          className="h-10 rounded-full px-6 text-sm font-semibold"
        >
          {pending ? "Saving…" : "Update password"}
        </Button>
        <Button asChild variant="outline" className="h-10 rounded-full px-5">
          <Link href="/admin">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
