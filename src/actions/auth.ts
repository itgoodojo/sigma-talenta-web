"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { API_URL } from "@/lib/env";
import { setToken, clearToken } from "@/lib/auth";
import type { ApiResponse, AuthUser } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type LoginState = { error?: string };

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid email and password." };
  }

  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed.data),
  });

  const body = (await res.json().catch(() => null)) as
    | (ApiResponse<{ token: string; user: AuthUser }> & {
        error?: { code: string };
      })
    | null;

  if (!res.ok || !body || body.success !== true) {
    const code = body && "error" in body ? body.error?.code : undefined;
    if (res.status === 429 || code === "TOO_MANY_REQUESTS") {
      return { error: "Too many attempts. Please try again later." };
    }
    return {
      error:
        code === "INVALID_CREDENTIALS"
          ? "Invalid email or password."
          : code === "ACCOUNT_DISABLED"
            ? "This account is disabled."
            : "Login failed. Please try again.",
    };
  }

  await setToken(body.data.token);
  if (body.data.user.mustChangePassword) {
    redirect("/admin/account?first=1");
  }
  if (body.data.user.role === "EDITOR" || body.data.user.role === "AUTHOR") {
    redirect("/admin/articles");
  }
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await clearToken();
  redirect("/admin/login");
}
