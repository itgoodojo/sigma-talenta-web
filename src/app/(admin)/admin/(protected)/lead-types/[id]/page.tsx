import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, apiFetchList, ApiRequestError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { brandLabel } from "@/lib/product-brand";
import type { LeadType, ProductRef } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { LeadTypeForm } from "@/components/admin/lead-type-form";
import { DeleteLeadTypeButton } from "@/components/admin/delete-lead-type-button";

export const metadata: Metadata = {
  title: "Edit lead type",
};

export default async function EditLeadTypePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";

  let leadType: LeadType;
  try {
    leadType = await apiFetch<LeadType>(`/admin/lead-types/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && e.status === 404) notFound();
    throw e;
  }

  const products = isSuperAdmin
    ? (await apiFetchList<ProductRef>("/admin/products?limit=50")).items
    : [];
  const readOnly = !isSuperAdmin && leadType.productId === null;
  const editable = !readOnly;

  return (
    <div>
      <PageHeader
        title={leadType.name}
        description={`${leadType.code} · ${leadType.product ? brandLabel(leadType.product) : "Global"} · ${
          (leadType.fieldSchema?.fields ?? []).length
        } extra field(s)`}
        action={
          editable ? (
            <DeleteLeadTypeButton
              id={leadType.id}
              itemName={leadType.name}
              redirectTo="/admin/lead-types"
            />
          ) : undefined
        }
      />

      {readOnly ? (
        <p
          role="note"
          className="mt-4 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground/80"
        >
          Global lead type — read-only for product admins. Only a Super Admin can change
          it.
        </p>
      ) : null}

      <div className="mt-6">
        <LeadTypeForm
          leadType={leadType}
          products={products}
          isSuperAdmin={isSuperAdmin}
          readOnly={readOnly}
        />
      </div>
    </div>
  );
}
