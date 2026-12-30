import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, apiFetchList, ApiRequestError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { Article, ArticleRevision, ProductRef } from "@/lib/types";
import { updateArticle } from "@/actions/articles";
import { ArticleForm } from "@/components/admin/article-form";
import { ArticleRevisionsPanel } from "@/components/admin/article-revisions-panel";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Edit article",
};

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ restored?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";

  let article: Article;
  try {
    article = await apiFetch<Article>(`/admin/articles/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && (e.status === 404 || e.status === 403)) notFound();
    throw e;
  }
  const [{ items: products }, revisions] = await Promise.all([
    isSuperAdmin
      ? apiFetchList<ProductRef>("/admin/products?limit=50")
      : Promise.resolve({ items: [] as ProductRef[] }),
    apiFetch<ArticleRevision[]>(`/admin/articles/${id}/revisions`),
  ]);

  return (
    <AdminFormShell title="Edit article" backHref="/admin/articles">
      {sp.restored === "1" ? (
        <p
          role="status"
          className="mb-5 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Revision restored. Public pages have been revalidated.
        </p>
      ) : null}
      <ArticleForm
        action={updateArticle.bind(null, id)}
        initial={article}
        products={products}
        isSuperAdmin={isSuperAdmin}
        currentBrandName={session?.product?.name ?? null}
      />
      <ArticleRevisionsPanel
        articleId={id}
        currentSlug={article.slug}
        revisions={revisions}
      />
    </AdminFormShell>
  );
}
