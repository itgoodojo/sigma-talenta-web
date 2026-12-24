import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { ProductRef } from "@/lib/types";
import { createUser } from "@/actions/users";
import { UserForm } from "@/components/admin/user-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "New admin",
};

export default async function NewAdminPage() {
  const session = await getSession();
  if (session?.role !== "SUPER_ADMIN") notFound();
  const { items: products } = await apiFetchList<ProductRef>("/admin/products?limit=50");
  const brands = products.filter((product) => product.code !== "MAIN");

  return (
    <AdminFormShell title="New admin" backHref="/admin/users">
      <UserForm action={createUser} products={brands} />
    </AdminFormShell>
  );
}
