"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { PasswordFormState } from "@/actions/password";
import { Button } from "@/components/ui/button";
import {
  Field,
  FormError,
  FormSection,
} from "@/components/admin/form-controls";
import { PasswordField } from "@/components/admin/password-field";
import { PasswordRequirements } from "@/components/admin/password-requirements";
import { isStrongPassword } from "@/lib/password";

export function ResetPasswordForm({
  action,
}: {
  action: (prev: PasswordFormState, formData: FormData) => Promise<PasswordFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, {} as PasswordFormState);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const strong = isStrongPassword(newPassword);
  const mismatch = confirmPassword.length > 0 && confirmPassword !== newPassword;
  const canSubmit =
    strong && confirmPassword.length > 0 && confirmPassword === newPassword;

  if (state.success) {
    return (
      <div className="space-y-5 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-500/10 text-emerald-600">
          <CheckCircle2 aria-hidden className="size-6" />
        </span>
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-secondary">
            Password updated
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You can now sign in with your new password.
          </p>
        </div>
        <Button asChild className="h-10 rounded-full px-6 text-sm font-semibold">
          <Link href="/admin/login">Go to sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-secondary">
          Choose a new password
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Set a new password for your admin account.
        </p>
      </div>

      <form action={formAction} className="space-y-6">
        <FormSection title="Password">
          <div className="space-y-4">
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
            </Field>
            <PasswordRequirements value={newPassword} />
          </div>
        </FormSection>

        {state.error ? <FormError message={state.error} /> : null}

        <Button
          type="submit"
          disabled={pending || !canSubmit}
          className="h-10 w-full rounded-full px-6 text-sm font-semibold"
        >
          {pending ? "Saving…" : "Set new password"}
        </Button>
      </form>
    </div>
  );
}
