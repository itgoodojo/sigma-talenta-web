"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optStr, str } from "@/lib/form";
import type { Article } from "@/lib/types";

const articleSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  titleId: z.string().max(255).nullable(),
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers, dashes only"),
  excerpt: z.string().max(1000, "Excerpt must be at most 1000 characters").nullable(),
  excerptId: z.string().max(1000, "Excerpt (ID) must be at most 1000 characters").nullable(),
  content: z.string().max(100000, "Content is too long").nullable(),
  contentId: z.string().max(100000, "Content (ID) is too long").nullable(),
  coverImage: z.string().max(500).nullable(),
  seoTitle: z.string().trim().max(255, "Meta title must be at most 255 characters").nullable(),
  seoTitleId: z
    .string()
    .trim()
    .max(255, "Meta title (ID) must be at most 255 characters")
    .nullable(),
  seoDescription: z
    .string()
    .trim()
    .max(1000, "Meta description must be at most 1000 characters")
    .nullable(),
  seoDescriptionId: z
    .string()
    .trim()
    .max(1000, "Meta description (ID) must be at most 1000 characters")
    .nullable(),
  ogImage: z.string().trim().max(500).nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  publishedAt: z.string().datetime({ offset: true }).nullable(),
  productId: z.string().uuid().optional(),
});

export type ArticleFormState = { error?: string };

export type RevisionRestoreState = { error?: string };

export type ReviewActionState = { error?: string };

/** Empty editor output like `<p></p>` becomes null; images-only content counts as filled. */
function normalizeHtml(raw: string): string | null {
  if (raw.trim() === "") return null;
  // Tiptap leaves a trailing empty paragraph after the last block; drop it.
  const cleaned = raw
    .replace(/(?:<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>\s*)+$/i, "")
    .trim();
  if (cleaned === "") return null;
  const text = cleaned.replace(/<[^>]*>/g, "").trim();
  const hasImage = /<img\b/i.test(cleaned);
  return text.length > 0 || hasImage ? cleaned : null;
}

/**
 * PUBLISHED + future date = scheduled. Empty publish time publishes now (for
 * edits this explicitly resets a previously scheduled time to the current time);
 * DRAFT/ARCHIVED always clears publishedAt.
 */
function resolvePublishedAt(status: string, rawLocalIso: string): string | null {
  if (status !== "PUBLISHED") return null;
  const trimmed = rawLocalIso.trim();
  return trimmed === "" ? new Date().toISOString() : trimmed;
}

function articleInput(formData: FormData) {
  const status = str(formData, "status") || "DRAFT";
  return {
    title: str(formData, "title"),
    titleId: optStr(formData, "titleId"),
    slug: str(formData, "slug"),
    excerpt: optStr(formData, "excerpt"),
    excerptId: optStr(formData, "excerptId"),
    content: normalizeHtml(String(formData.get("content") ?? "")),
    contentId: normalizeHtml(String(formData.get("contentId") ?? "")),
    coverImage: optStr(formData, "coverImage"),
    seoTitle: optStr(formData, "seoTitle"),
    seoTitleId: optStr(formData, "seoTitleId"),
    seoDescription: optStr(formData, "seoDescription"),
    seoDescriptionId: optStr(formData, "seoDescriptionId"),
    ogImage: optStr(formData, "ogImage"),
    status,
    publishedAt: resolvePublishedAt(status, str(formData, "publishedAt")),
    productId: optStr(formData, "productId") ?? undefined,
  };
}

function revalidateArticles(slug?: string) {
  revalidatePath("/admin/articles");
  revalidatePath("/admin");
  revalidateTag("articles", { expire: 0 });
  if (slug) {
    revalidateTag(`articles:${slug}`, { expire: 0 });
    revalidatePath(`/en/blog/${slug}`);
    revalidatePath(`/id/blog/${slug}`);
  }
  for (const locale of ["en", "id"]) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/blog`);
  }
}

export async function createArticle(
  _prev: ArticleFormState,
  formData: FormData,
): Promise<ArticleFormState> {
  const input = articleInput(formData);
  const parsed = articleSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Article>("/admin/articles", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateArticles(input.slug);
  redirect("/admin/articles?saved=1");
}

export async function updateArticle(
  id: string,
  _prev: ArticleFormState,
  formData: FormData,
): Promise<ArticleFormState> {
  const input = articleInput(formData);
  const parsed = articleSchema.omit({ productId: true }).safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Article>(`/admin/articles/${id}`, {
      method: "PUT",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateArticles(input.slug);
  redirect("/admin/articles?saved=1");
}

export async function deleteArticle(id: string) {
  await apiFetch(`/admin/articles/${id}`, { method: "DELETE" });
  revalidateArticles();
  redirect("/admin/articles?deleted=1");
}

/** Create (or reuse) the opaque preview token for an article. */
export async function generatePreviewToken(
  articleId: string,
): Promise<{ previewToken?: string; error?: string }> {
  try {
    const data = await apiFetch<{ previewToken: string }>(
      `/admin/articles/${articleId}/preview-token`,
      { method: "POST" },
    );
    return { previewToken: data.previewToken };
  } catch (e) {
    return { error: actionMessage(e) };
  }
}

/** Restore a previous snapshot; the backend saves the current state first. */
export async function restoreArticleRevision(
  articleId: string,
  currentSlug: string,
  revisionId: string,
  _prev: RevisionRestoreState,
  _formData: FormData,
): Promise<RevisionRestoreState> {
  void _prev;
  void _formData;
  let article: Article;
  try {
    article = await apiFetch<Article>(
      `/admin/articles/${articleId}/revisions/${revisionId}/restore`,
      { method: "POST" },
    );
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateArticles(article.slug);
  if (currentSlug && currentSlug !== article.slug) {
    revalidateArticles(currentSlug);
  }
  revalidatePath(`/admin/articles/${articleId}`);
  redirect(`/admin/articles/${articleId}?restored=1`);
}

/** AUTHOR submits their own draft for editorial review. */
export async function submitArticleForReview(
  articleId: string,
  slug: string,
): Promise<ReviewActionState> {
  try {
    await apiFetch(`/admin/articles/${articleId}/submit-review`, { method: "POST" });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateArticles(slug);
  revalidatePath(`/admin/articles/${articleId}`);
  redirect(`/admin/articles/${articleId}?review=submitted`);
}

/** AUTHOR withdraws a pending submission to keep editing. */
export async function withdrawArticleReview(
  articleId: string,
  slug: string,
): Promise<ReviewActionState> {
  try {
    await apiFetch(`/admin/articles/${articleId}/withdraw-review`, { method: "POST" });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateArticles(slug);
  revalidatePath(`/admin/articles/${articleId}`);
  redirect(`/admin/articles/${articleId}?review=withdrawn`);
}

/** EDITOR/ADMIN approves (publishes) or requests changes on a pending article. */
export async function reviewArticle(
  articleId: string,
  slug: string,
  decision: "APPROVE" | "REQUEST_CHANGES",
  note: string,
): Promise<ReviewActionState> {
  try {
    await apiFetch(`/admin/articles/${articleId}/review`, {
      method: "POST",
      body: JSON.stringify({ decision, note: note.trim() || null }),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateArticles(slug);
  revalidatePath(`/admin/articles/${articleId}`);
  redirect(
    `/admin/articles/${articleId}?review=${decision === "APPROVE" ? "approved" : "changes-requested"}`,
  );
}
