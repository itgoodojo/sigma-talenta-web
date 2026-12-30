import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, apiFetchList, ApiRequestError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { Article, ArticleRevision, ProductRef } from "@/lib/types";
import { updateArticle } from "@/actions/articles";
import { ArticleForm } from "@/components/admin/article-form";
import { ArticleReviewPanel } from "@/components/admin/article-review-panel";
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
  searchParams: Promise<{ restored?: string; review?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const session = await getSession();
  const role = session?.role ?? "PRODUCT_ADMIN";
  const isSuperAdmin = role === "SUPER_ADMIN";
  const canSeeRevisions = role !== "AUTHOR";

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
    canSeeRevisions
      ? apiFetch<ArticleRevision[]>(`/admin/articles/${id}/revisions`)
      : Promise.resolve([] as ArticleRevision[]),
  ]);

  const reviewBanner =
    sp.review === "submitted"
      ? {
          tone: "info",
          text: "Submitted for review. An editor or admin will review your draft shortly.",
        }
      : sp.review === "withdrawn"
        ? {
            tone: "info",
            text: "Submission withdrawn. You can edit the draft and submit it again when ready.",
          }
        : sp.review === "approved"
          ? {
              tone: "success",
              text: "Approved and published. The public site has been revalidated.",
            }
          : sp.review === "changes-requested"
            ? {
                tone: "warning",
                text: "Changes requested. Check the review note below and resubmit when ready.",
              }
            : null;

  return (
    <AdminFormShell title="Edit article" backHref="/admin/articles">
      {reviewBanner ? (
        <p
          role="status"
          className={
            reviewBanner.tone === "warning"
              ? "mb-5 rounded-xl border border-amber-600/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200"
              : reviewBanner.tone === "info"
                ? "mb-5 rounded-xl border border-indigo-600/25 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-900 dark:text-indigo-200"
                : "mb-5 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
          }
        >
          {reviewBanner.text}
        </p>
      ) : null}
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
        role={role}
      />
      <ArticleReviewPanel
        articleId={id}
        slug={article.slug}
        role={role}
        status={article.status}
        reviewStatus={article.reviewStatus}
        reviewNote={article.reviewNote}
        submittedAt={article.submittedAt}
        reviewedAt={article.reviewedAt}
        authorName={article.author?.name ?? null}
      />
      {canSeeRevisions ? (
        <ArticleRevisionsPanel
          articleId={id}
          currentSlug={article.slug}
          revisions={revisions}
        />
      ) : null}
    </AdminFormShell>
  );
}
