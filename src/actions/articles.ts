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
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  productId: z.string().uuid().optional(),
});

export type ArticleFormState = { error?: string };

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

function articleInput(formData: FormData) {
  return {
    title: str(formData, "title"),
    titleId: optStr(formData, "titleId"),
    slug: str(formData, "slug"),
    excerpt: optStr(formData, "excerpt"),
    excerptId: optStr(formData, "excerptId"),
    content: normalizeHtml(String(formData.get("content") ?? "")),
    contentId: normalizeHtml(String(formData.get("contentId") ?? "")),
    coverImage: optStr(formData, "coverImage"),
    status: str(formData, "status") || "DRAFT",
    productId: optStr(formData, "productId") ?? undefined,
  };
}

function revalidateArticles() {
  revalidatePath("/admin/articles");
  revalidatePath("/admin");
  revalidateTag("articles", { expire: 0 });
  for (const locale of ["en", "id"]) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/blog`);
  }
}

export async function createArticle(
  _prev: ArticleFormState,
  formData: FormData,
): Promise<ArticleFormState> {
  const parsed = articleSchema.safeParse(articleInput(formData));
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
  revalidateArticles();
  redirect("/admin/articles?saved=1");
}

export async function updateArticle(
  id: string,
  _prev: ArticleFormState,
  formData: FormData,
): Promise<ArticleFormState> {
  const {
    title,
    titleId,
    slug,
    excerpt,
    excerptId,
    content,
    contentId,
    coverImage,
    status,
  } = articleInput(formData);
  const parsed = articleSchema.omit({ productId: true }).safeParse({
    title,
    titleId,
    slug,
    excerpt,
    excerptId,
    content,
    contentId,
    coverImage,
    status,
  });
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
  revalidateArticles();
  redirect("/admin/articles?saved=1");
}

export async function deleteArticle(id: string) {
  await apiFetch(`/admin/articles/${id}`, { method: "DELETE" });
  revalidateArticles();
  redirect("/admin/articles?deleted=1");
}
