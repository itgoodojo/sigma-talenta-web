"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { isStrongPassword, PASSWORD_POLICY_MESSAGE } from "@/lib/password";
import { SITE_URL } from "@/lib/env";
import { optStr, str } from "@/lib/form";
import type { AdminUser } from "@/lib/types";

const roleSchema = z.enum(["SUPER_ADMIN", "PRODUCT_ADMIN", "EDITOR", "AUTHOR"]);
const statusSchema = z.enum(["ACTIVE", "DISABLED"]);

const userName = z.string().trim().min(1, "Name is required").max(120);

const createSchema = z.object({
  name: userName,
  email: z.string().trim().email("Enter a valid email address").max(255),
  password: z
    .string()
    .min(8, PASSWORD_POLICY_MESSAGE)
    .max(128, PASSWORD_POLICY_MESSAGE)
    .refine(isStrongPassword, { message: PASSWORD_POLICY_MESSAGE }),
  role: roleSchema,
  productId: z.string().uuid().nullable(),
  status: statusSchema,
});

const updateSchema = z.object({
  name: userName,
  role: roleSchema.optional(),
  productId: z.string().uuid().nullable().optional(),
  status: statusSchema.optional(),
});

export type UserFormState = { error?: string };
export type ResetLinkState = { url?: string; expiresAt?: string; error?: string };
export type UserStatusState = { error?: string };

function revalidateUsers() {
  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

export async function createUser(
  _prev: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const roleValue = optStr(formData, "role") ?? "";
  const roleParsed = roleSchema.safeParse(roleValue);
  if (!roleParsed.success) return { error: "Choose a role for this user." };

  const productId = roleParsed.data === "SUPER_ADMIN" ? null : optStr(formData, "productId");
  if (roleParsed.data !== "SUPER_ADMIN" && !productId) {
    return { error: "Select a brand for this role." };
  }

  const parsed = createSchema.safeParse({
    name: str(formData, "name"),
    email: str(formData, "email"),
    password: String(formData.get("password") ?? ""),
    role: roleParsed.data,
    productId,
    status: optStr(formData, "status") ?? "ACTIVE",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<AdminUser>("/admin/users", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateUsers();
  redirect("/admin/users?saved=1");
}

export async function updateUser(
  id: string,
  _prev: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const roleRaw = optStr(formData, "role");
  const roleParsed = roleRaw ? roleSchema.safeParse(roleRaw) : null;
  if (roleParsed && !roleParsed.success) return { error: "Choose a valid role." };

  const statusRaw = optStr(formData, "status");
  const statusParsed = statusRaw ? statusSchema.safeParse(statusRaw) : null;
  if (statusParsed && !statusParsed.success) return { error: "Choose a valid status." };

  const payload: Record<string, unknown> = { name: str(formData, "name") };
  if (roleParsed?.success) {
    payload.role = roleParsed.data;
    if (roleParsed.data === "SUPER_ADMIN") {
      payload.productId = null;
    } else {
      const productId = optStr(formData, "productId");
      if (!productId) return { error: "Select a brand for this role." };
      payload.productId = productId;
    }
  }
  if (statusParsed?.success) payload.status = statusParsed.data;

  const parsed = updateSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<AdminUser>(`/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateUsers();
  redirect("/admin/users?saved=1");
}

/** Generate a one-time reset link (raw token is returned once and never stored). */
export async function createResetLink(userId: string): Promise<ResetLinkState> {
  try {
    const data = await apiFetch<{ token: string; expiresAt: string }>(
      `/admin/users/${userId}/reset-link`,
      { method: "POST" },
    );
    revalidateUsers();
    return {
      url: `${SITE_URL}/admin/reset-password/${data.token}`,
      expiresAt: data.expiresAt,
    };
  } catch (e) {
    return { error: actionMessage(e) };
  }
}

export async function changeUserStatus(
  id: string,
  nextStatus: "ACTIVE" | "DISABLED",
  _prev: UserStatusState,
  _formData: FormData,
): Promise<UserStatusState> {
  void _prev;
  void _formData;
  const parsed = statusSchema.safeParse(nextStatus);
  if (!parsed.success) {
    return { error: "Invalid status." };
  }

  try {
    await apiFetch<AdminUser>(`/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: parsed.data }),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }

  revalidateUsers();
  revalidatePath(`/admin/users/${id}`);
  redirect("/admin/users?saved=status");
}
