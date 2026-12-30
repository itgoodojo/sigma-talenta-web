import type { Metadata } from "next";
import { apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { ProductRef } from "@/lib/types";
import { createArticle } from "@/actions/articles";
import { ArticleForm } from "@/components/admin/article-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "New article",
};

export default async function NewArticlePage() {
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";
  const { items: products } = isSuperAdmin
    ? await apiFetchList<ProductRef>("/admin/products?limit=50")
    : { items: [] as ProductRef[] };
  const mainProduct = products.find((product) => product.code === "MAIN");

  return (
    <AdminFormShell title="New article" backHref="/admin/articles">
      <ArticleForm
        action={createArticle}
        products={products}
        isSuperAdmin={isSuperAdmin}
        defaultProductId={mainProduct?.id ?? session?.productId ?? null}
        currentBrandName={session?.product?.name ?? null}
        role={session?.role ?? "PRODUCT_ADMIN"}
      />
    </AdminFormShell>
  );
}
