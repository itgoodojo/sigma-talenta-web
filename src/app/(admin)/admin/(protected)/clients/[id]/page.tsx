import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, apiFetchList, ApiRequestError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { Client, ProductRef } from "@/lib/types";
import { updateClient } from "@/actions/clients";
import { ClientForm } from "@/components/admin/client-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Edit client",
};

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";

  let client: Client;
  try {
    client = await apiFetch<Client>(`/admin/clients/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && (e.status === 404 || e.status === 403)) notFound();
    throw e;
  }
  const { items: products } = isSuperAdmin
    ? await apiFetchList<ProductRef>("/admin/products?limit=50")
    : { items: [] as ProductRef[] };

  return (
    <AdminFormShell title="Edit client" backHref="/admin/clients">
      <ClientForm
        action={updateClient.bind(null, id)}
        initial={client}
        products={products}
        isSuperAdmin={isSuperAdmin}
        currentBrandName={session?.product?.name ?? null}
      />
    </AdminFormShell>
  );
}
