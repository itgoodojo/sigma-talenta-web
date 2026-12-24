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
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers, dashes only"),
  excerpt: z.string().max(1000, "Excerpt must be at most 1000 characters").nullable(),
  content: z.string().max(100000, "Content is too long").nullable(),
  coverImage: z.string().max(500).nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  productId: z.string().uuid().optional(),
});

export type ArticleFormState = { error?: string };

function articleInput(formData: FormData) {
  const rawContent = String(formData.get("content") ?? "");
  return {
    title: str(formData, "title"),
    slug: str(formData, "slug"),
    excerpt: optStr(formData, "excerpt"),
    content: rawContent.trim() === "" ? null : rawContent,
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
  const { title, slug, excerpt, content, coverImage, status } = articleInput(formData);
  const parsed = articleSchema
    .omit({ productId: true })
    .safeParse({ title, slug, excerpt, content, coverImage, status });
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
