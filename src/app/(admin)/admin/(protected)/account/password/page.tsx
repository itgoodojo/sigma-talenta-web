import { redirect } from "next/navigation";

/**
 * Legacy URL kept working: password change now lives on /admin/account.
 * Preserves ?first=1 and ?saved=1 so old links/banners keep their context.
 */
export default async function LegacyAccountPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ first?: string; saved?: string }>;
}) {
  const sp = await searchParams;
  const query = new URLSearchParams();
  if (sp.first) query.set("first", sp.first);
  if (sp.saved) query.set("saved", sp.saved);
  const suffix = query.toString();
  redirect(`/admin/account${suffix ? `?${suffix}` : ""}`);
}
