"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { changeOwnPassword, type PasswordFormState } from "@/actions/password";
import { Button } from "@/components/ui/button";
import {
  Field,
  FormError,
  FormGrid,
  FormSection,
} from "@/components/admin/form-controls";
import { PasswordField } from "@/components/admin/password-field";
import { PasswordRequirements } from "@/components/admin/password-requirements";
import { isStrongPassword } from "@/lib/password";

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changeOwnPassword, {} as PasswordFormState);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const strong = isStrongPassword(newPassword);
  const mismatch = confirmPassword.length > 0 && confirmPassword !== newPassword;
  const sameAsCurrent =
    currentPassword.length > 0 &&
    newPassword.length > 0 &&
    newPassword === currentPassword;
  const canSubmit =
    currentPassword.length > 0 &&
    strong &&
    confirmPassword.length > 0 &&
    confirmPassword === newPassword &&
    !sameAsCurrent;

  return (
    <form action={formAction} className="space-y-6">
      <FormSection
        title="Change your password"
        description="Enter your current password, then choose a new one. Changing it signs out your other sessions."
      >
        <Field label="Current password" htmlFor="currentPassword">
          <PasswordField
            id="currentPassword"
            name="currentPassword"
            value={currentPassword}
            onChange={setCurrentPassword}
            autoComplete="current-password"
            required
          />
        </Field>
        <FormGrid>
          <Field label="New password" htmlFor="newPassword">
            <PasswordField
              id="newPassword"
              name="newPassword"
              value={newPassword}
              onChange={setNewPassword}
              autoComplete="new-password"
              required
            />
          </Field>
          <Field label="Confirm new password" htmlFor="confirmPassword">
            <PasswordField
              id="confirmPassword"
              name="confirmPassword"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
              required
            />
            {mismatch ? (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                Passwords do not match.
              </p>
            ) : null}
            {sameAsCurrent ? (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                New password must be different from the current password.
              </p>
            ) : null}
          </Field>
        </FormGrid>
        <PasswordRequirements value={newPassword} />
      </FormSection>

      {state.error ? <FormError message={state.error} /> : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-border/70 pt-5">
        <Button
          type="submit"
          disabled={pending || !canSubmit}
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
