import type { Metadata } from "next";
import { apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { ProductRef } from "@/lib/types";
import { createClient } from "@/actions/clients";
import { ClientForm } from "@/components/admin/client-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "New client",
};

export default async function NewClientPage() {
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";
  const { items: products } = isSuperAdmin
    ? await apiFetchList<ProductRef>("/admin/products?limit=50")
    : { items: [] as ProductRef[] };
  const mainProduct = products.find((p) => p.code === "MAIN");

  return (
    <AdminFormShell title="New client" backHref="/admin/clients">
      <ClientForm
        action={createClient}
        products={products}
        isSuperAdmin={isSuperAdmin}
        defaultProductId={mainProduct?.id ?? session?.productId ?? null}
        currentBrandName={session?.product?.name ?? null}
      />
    </AdminFormShell>
  );
}
