import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { SiteSettings } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { SiteSettingsForm } from "@/components/admin/site-settings-form";

export const metadata: Metadata = {
  title: "Site Settings",
};

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const sp = await searchParams;
  const session = await getSession();
  const settings = await apiFetch<SiteSettings>("/admin/site-settings");
  const scopeName =
    session?.role === "SUPER_ADMIN"
      ? "current X-Product (MAIN portal)"
      : (session?.product?.name ?? "your brand");

  return (
    <div>
      <PageHeader
        title="Site Settings"
        description={`Public contact details, bilingual address, and social links for ${scopeName}. Values are used across the site, footer, contact page, and Organization JSON-LD.`}
      />

      {sp.saved === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Saved. Public pages and JSON-LD have been revalidated.
        </p>
      )}

      <div className="mt-6 max-w-3xl">
        <SiteSettingsForm settings={settings} />
      </div>
    </div>
  );
}
