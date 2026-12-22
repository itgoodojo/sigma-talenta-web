"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optInt, optStr, str } from "@/lib/form";
import type { Chapter } from "@/lib/types";

const chapterSchema = z.object({
  name: z.string().min(1, "Name is required").max(150),
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers, dashes only"),
  tagline: z.string().max(255).nullable(),
  summary: z.string().max(5000).nullable(),
  highlights: z.array(z.string().min(1).max(300)).max(8, "At most 8 highlights"),
  subdomainUrl: z.string().url("Subdomain URL must be a full URL").max(500).nullable(),
  productCode: z.string().max(50).nullable(),
  accent: z.enum(["brass", "steel", "terracotta"]),
  image: z.string().max(500).nullable(),
  sortOrder: z.number().int(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export type ChapterFormState = { error?: string };

function chapterInput(formData: FormData) {
  const highlights = str(formData, "highlights")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return {
    name: str(formData, "name"),
    slug: str(formData, "slug"),
    tagline: optStr(formData, "tagline"),
    summary: optStr(formData, "summary"),
    highlights,
    subdomainUrl: optStr(formData, "subdomainUrl"),
    productCode: optStr(formData, "productCode"),
    accent: str(formData, "accent") || "brass",
    image: optStr(formData, "image"),
    sortOrder: optInt(formData, "sortOrder") ?? 0,
    status: str(formData, "status") || "ACTIVE",
  };
}

function revalidateChapters(slug?: string) {
  revalidatePath("/admin/chapters");
  revalidatePath("/admin");
  revalidateTag("chapters", { expire: 0 });
  if (slug) revalidateTag(`chapters:${slug}`, { expire: 0 });
  for (const locale of ["en", "id"]) {
    revalidatePath(`/${locale}`);
    if (slug) revalidatePath(`/${locale}/${slug}`);
  }
}

export async function createChapter(
  _prev: ChapterFormState,
  formData: FormData,
): Promise<ChapterFormState> {
  const parsed = chapterSchema.safeParse(chapterInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Chapter>("/admin/chapters", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateChapters(parsed.data.slug);
  redirect("/admin/chapters?saved=1");
}

export async function updateChapter(
  id: string,
  _prev: ChapterFormState,
  formData: FormData,
): Promise<ChapterFormState> {
  const parsed = chapterSchema.safeParse(chapterInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Chapter>(`/admin/chapters/${id}`, {
      method: "PUT",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateChapters(parsed.data.slug);
  redirect("/admin/chapters?saved=1");
}

export async function deleteChapter(id: string, slug?: string) {
  await apiFetch(`/admin/chapters/${id}`, { method: "DELETE" });
  revalidateChapters(slug);
  redirect("/admin/chapters?deleted=1");
}
