"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { API_URL, PRODUCT_CODE } from "@/lib/env";
import { apiFetch } from "@/lib/api";
import { isStrongPassword, PASSWORD_POLICY_MESSAGE } from "@/lib/password";
import { setToken } from "@/lib/auth";
import { actionMessage } from "@/lib/errors";
import type { AuthUser } from "@/lib/types";

export type PasswordFormState = { error?: string; success?: boolean };

const strongPassword = z
  .string()
  .min(8, PASSWORD_POLICY_MESSAGE)
  .max(128, PASSWORD_POLICY_MESSAGE)
  .refine(isStrongPassword, { message: PASSWORD_POLICY_MESSAGE });

const changeSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password").max(128),
  newPassword: strongPassword,
});

const resetSchema = z.object({
  newPassword: strongPassword,
});

export async function changeOwnPassword(
  _prev: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const parsed = changeSchema.safeParse({ currentPassword, newPassword });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  if (parsed.data.newPassword !== confirmPassword) {
    return { error: "New password and confirmation do not match." };
  }
  if (parsed.data.newPassword === parsed.data.currentPassword) {
    return { error: "New password must be different from the current password." };
  }
  try {
    const result = await apiFetch<{ token: string; user: AuthUser }>(
      "/auth/change-password",
      {
        method: "POST",
        body: JSON.stringify(parsed.data),
      },
    );
    // Changing the password bumps tokenVersion; store the fresh token so this
    // session stays valid while other sessions are signed out.
    await setToken(result.token);
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin");
  redirect("/admin/account/password?saved=1");
}

/**
 * Complete a password reset with the token from the reset link. Does not use
 * apiFetch because the caller is anonymous (no session cookie yet).
 */
export async function submitPasswordReset(
  token: string,
  _prev: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const parsed = resetSchema.safeParse({ newPassword });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  if (parsed.data.newPassword !== confirmPassword) {
    return { error: "New password and confirmation do not match." };
  }

  try {
    const res = await fetch(`${API_URL}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Product": PRODUCT_CODE },
      body: JSON.stringify({ token, newPassword: parsed.data.newPassword }),
      cache: "no-store",
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as
        | { error?: { code?: string } }
        | null;
      const code = body?.error?.code;
      if (code === "INVALID_RESET_TOKEN") {
        return { error: "This reset link is invalid or has expired. Ask a super admin for a new link." };
      }
      return { error: "Could not reset your password. Please try again." };
    }
  } catch {
    return { error: "Could not reach the server. Please try again." };
  }
  return { success: true };
}
