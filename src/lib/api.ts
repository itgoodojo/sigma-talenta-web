import { redirect } from "next/navigation";
import { API_URL, PRODUCT_CODE } from "@/lib/env";
import { getToken } from "@/lib/auth";
import type { ApiError, ApiResponse, ListMeta } from "@/lib/types";

export class ApiRequestError extends Error {
  status: number;
  code: string;
  details: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function safeError(res: Response): Promise<ApiError["error"] | null> {
  try {
    const body = (await res.json()) as ApiError;
    if (body && body.success === false && body.error) return body.error;
    return null;
  } catch {
    return null;
  }
}

async function throwIfError(res: Response): Promise<void> {
  if (res.ok) return;
  const err = await safeError(res);
  throw new ApiRequestError(
    res.status,
    err?.code ?? "UNKNOWN",
    err?.message ?? `API ${res.status}`,
    err?.details,
  );
}

const DEFAULT_REVALIDATE = 60;

/**
 * Derive cache tags from a public API path so admin mutations can purge the
 * matching data immediately: "/chapters" -> ["chapters"], "/chapters/x" ->
 * ["chapters", "chapters:x"], "/services?page=1" -> ["services"].
 */
function deriveCacheTags(path: string, extra?: string[]): string[] {
  const [pathname] = path.split("?");
  const segments = pathname.split("/").filter(Boolean);
  const tags = new Set<string>(extra ?? []);
  if (segments[0]) {
    tags.add(segments[0]);
    if (segments[1]) tags.add(`${segments[0]}:${segments[1]}`);
  }
  return [...tags];
}

interface PublicReadOptions {
  /** Override X-Product (used to fetch a chapter's services from that product). */
  productCode?: string;
  tags?: string[];
}

/**
 * Public read (server components). Cache-friendly ISR, scoped by X-Product.
 * Tagged so `revalidateTag` from admin actions invalidates immediately, with a
 * 60s time-based revalidate as a safety net.
 */
export async function getPublic<T>(
  path: string,
  opts?: PublicReadOptions,
): Promise<T> {
  const res = await fetch(`${API_URL}/api/public${path}`, {
    headers: { "X-Product": opts?.productCode ?? PRODUCT_CODE },
    next: {
      revalidate: DEFAULT_REVALIDATE,
      tags: deriveCacheTags(path, opts?.tags),
    },
  });
  await throwIfError(res);
  const body = (await res.json()) as ApiResponse<T>;
  return body.data;
}

/** Public list read: returns `{ items, meta }`. */
export async function getPublicList<T>(
  path: string,
  opts?: PublicReadOptions,
): Promise<{ items: T[]; meta: ListMeta | null }> {
  const res = await fetch(`${API_URL}/api/public${path}`, {
    headers: { "X-Product": opts?.productCode ?? PRODUCT_CODE },
    next: {
      revalidate: DEFAULT_REVALIDATE,
      tags: deriveCacheTags(path, opts?.tags),
    },
  });
  await throwIfError(res);
  const body = (await res.json()) as ApiResponse<T[]> & { meta?: ListMeta };
  return { items: body.data, meta: body.meta ?? null };
}

/**
 * Public write (no auth). Used by public forms. Never cached, and the
 * response carries no personal data back.
 */
export async function postPublic<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}/api/public${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Product": PRODUCT_CODE,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  await throwIfError(res);
  const payload = (await res.json()) as ApiResponse<T>;
  return payload.data;
}

/**
 * Authenticated fetch (server actions / RSC). Reads the JWT from the cookie,
 * never cached. Redirects to login on 401 (expired session).
 */
export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${API_URL}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Product": PRODUCT_CODE,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
    cache: "no-store",
  });
  if (res.status === 401) redirect("/admin/login");
  await throwIfError(res);
  const body = (await res.json()) as ApiResponse<T>;
  return body.data;
}

/** Authenticated list fetch returning rows plus pagination `meta`. */
export async function apiFetchList<T>(
  path: string,
  init: RequestInit = {},
): Promise<{ items: T[]; meta: ListMeta | null }> {
  const token = await getToken();
  const res = await fetch(`${API_URL}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Product": PRODUCT_CODE,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
    cache: "no-store",
  });
  if (res.status === 401) redirect("/admin/login");
  await throwIfError(res);
  const body = (await res.json()) as ApiResponse<T[]>;
  return { items: body.data, meta: body.meta ?? null };
}

/** Authenticated multipart upload (do not set Content-Type; fetch sets the boundary). */
export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${API_URL}/api${path}`, {
    method: "POST",
    headers: {
      "X-Product": PRODUCT_CODE,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
    cache: "no-store",
  });
  if (res.status === 401) redirect("/admin/login");
  await throwIfError(res);
  const body = (await res.json()) as ApiResponse<T>;
  return body.data;
}
