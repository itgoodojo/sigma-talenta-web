import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, apiFetchList, ApiRequestError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { AdminUser, ProductRef } from "@/lib/types";
import { updateUser } from "@/actions/users";
import { UserForm } from "@/components/admin/user-form";
import { ResetLinkButton } from "@/components/admin/reset-link-button";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Edit admin",
};

export default async function EditAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (session?.role !== "SUPER_ADMIN") notFound();

  let user: AdminUser;
  try {
    user = await apiFetch<AdminUser>(`/admin/users/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && e.status === 404) notFound();
    throw e;
  }
  const { items: products } = await apiFetchList<ProductRef>("/admin/products?limit=50");
  const brands = products.filter((product) => product.code !== "MAIN");

  return (
    <AdminFormShell title="Edit admin" backHref="/admin/users">
      <UserForm
        action={updateUser.bind(null, id)}
        initial={user}
        products={brands}
        isSelf={session.id === id}
        resetLink={<ResetLinkButton userId={user.id} userName={user.name} />}
      />
    </AdminFormShell>
  );
}
