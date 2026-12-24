import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, apiFetchList, ApiRequestError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { Article, ProductRef } from "@/lib/types";
import { updateArticle } from "@/actions/articles";
import { ArticleForm } from "@/components/admin/article-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Edit article",
};

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";

  let article: Article;
  try {
    article = await apiFetch<Article>(`/admin/articles/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && (e.status === 404 || e.status === 403)) notFound();
    throw e;
  }
  const { items: products } = isSuperAdmin
    ? await apiFetchList<ProductRef>("/admin/products?limit=50")
    : { items: [] as ProductRef[] };

  return (
    <AdminFormShell title="Edit article" backHref="/admin/articles">
      <ArticleForm
        action={updateArticle.bind(null, id)}
        initial={article}
        products={products}
        isSuperAdmin={isSuperAdmin}
        currentBrandName={session?.product?.name ?? null}
      />
    </AdminFormShell>
  );
}
