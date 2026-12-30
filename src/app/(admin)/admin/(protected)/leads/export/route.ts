import { API_URL, PRODUCT_CODE } from "@/lib/env";
import { getToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Streams the backend lead export CSV through the admin session. The browser
 * never sees the JWT; the backend enforces product scope and filters.
 */
export async function GET(request: Request) {
  const token = await getToken();
  if (!token) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const params = new URL(request.url).searchParams;
  const qs = params.toString();
  const res = await fetch(
    `${API_URL}/api/admin/leads/export.csv${qs ? `?${qs}` : ""}`,
    {
      headers: { Authorization: `Bearer ${token}`, "X-Product": PRODUCT_CODE },
      cache: "no-store",
    },
  );

  if (!res.ok) {
    return new Response(await res.text(), {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("content-type") ?? "application/json",
      },
    });
  }

  return new Response(await res.text(), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        res.headers.get("content-disposition") ?? 'attachment; filename="leads.csv"',
      "Cache-Control": "no-store",
    },
  });
}
