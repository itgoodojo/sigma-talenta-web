import type { Metadata } from "next";
import { apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { ProductRef } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { LeadTypeForm } from "@/components/admin/lead-type-form";

export const metadata: Metadata = {
  title: "New lead type",
};

export default async function NewLeadTypePage() {
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";
  const products = isSuperAdmin
    ? (await apiFetchList<ProductRef>("/admin/products?limit=50")).items
    : [];

  return (
    <div>
      <PageHeader
        title="New lead type"
        description="Define a contact-form variant and its fields. Active types become available on the public contact form."
      />
      <div className="mt-6">
        <LeadTypeForm products={products} isSuperAdmin={isSuperAdmin} />
      </div>
    </div>
  );
}
