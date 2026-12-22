import { cookies } from "next/headers";
import { API_URL, PRODUCT_CODE } from "@/lib/env";
import type { ApiResponse, AuthUser } from "@/lib/types";

const TOKEN_COOKIE = "token";

/** Backend token TTL (8 hours). Cookie mirrors it. */
const TOKEN_MAX_AGE = 60 * 60 * 8;

export async function setToken(token: string): Promise<void> {
  const store = await cookies();
  store.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_MAX_AGE,
  });
}

export async function getToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(TOKEN_COOKIE)?.value ?? null;
}

export async function clearToken(): Promise<void> {
  const store = await cookies();
  store.delete(TOKEN_COOKIE);
}

/** Resolve current admin from token. Returns null if missing/invalid/expired. */
export async function getSession(): Promise<AuthUser | null> {
  const token = await getToken();
  if (!token) return null;
  const res = await fetch(`${API_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}`, "X-Product": PRODUCT_CODE },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const body = (await res.json()) as ApiResponse<AuthUser>;
  return body.data;
}
