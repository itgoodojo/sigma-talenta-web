"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch, apiUpload, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optStr, str } from "@/lib/form";
import type { Media } from "@/lib/types";

export type MediaFormState = { error?: string; ok?: boolean };

export type MediaMetadataState = { error?: string; ok?: boolean; media?: Media };

export type LibraryUploadResult = { url?: string; error?: string };

const LIBRARY_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const LIBRARY_IMAGE_MAX_BYTES = 2 * 1024 * 1024;

/** Upload one image from an admin form field to the media library (no redirect). */
export async function uploadLibraryFile(
  formData: FormData,
): Promise<LibraryUploadResult> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please choose an image file." };
  }
  if (!LIBRARY_IMAGE_TYPES.includes(file.type)) {
    return { error: "Use a PNG, JPG or WEBP image." };
  }
  if (file.size > LIBRARY_IMAGE_MAX_BYTES) {
    return { error: "Image must be 2 MB or smaller." };
  }
  const fd = new FormData();
  fd.append("file", file);
  try {
    const media = await apiUpload<Media>("/admin/media", fd);
    revalidatePath("/admin/media");
    revalidatePath("/admin");
    return { url: media.url };
  } catch (e) {
    return { error: actionMessage(e) };
  }
}

export async function uploadMedia(
  _prev: MediaFormState,
  formData: FormData,
): Promise<MediaFormState> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please choose a file." };
  }
  const fd = new FormData();
  fd.append("file", file);
  try {
    await apiUpload<Media>("/admin/media", fd);
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/media");
  revalidatePath("/admin");
  redirect("/admin/media?saved=1");
}

function parseTags(raw: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const part of raw.split(",")) {
    const tag = part.trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
  }
  return tags;
}

export async function updateMediaMetadata(
  id: string,
  _prev: MediaMetadataState,
  formData: FormData,
): Promise<MediaMetadataState> {
  const altText = optStr(formData, "altText");
  const folder = str(formData, "folder").trim();
  const tags = parseTags(str(formData, "tags"));

  if (!folder) return { error: "Folder is required." };
  if (folder.length > 100) return { error: "Folder must be at most 100 characters." };
  if (altText && altText.length > 255) {
    return { error: "Alt text must be at most 255 characters." };
  }
  if (tags.length > 10) return { error: "Maximum 10 tags." };
  if (tags.some((tag) => tag.length > 30)) {
    return { error: "Each tag must be at most 30 characters." };
  }

  let media: Media;
  try {
    media = await apiFetch<Media>(`/admin/media/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ altText: altText ?? null, folder, tags }),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/media");
  return { ok: true, media };
}

export async function deleteMedia(id: string) {
  try {
    await apiFetch(`/admin/media/${id}`, { method: "DELETE" });
    revalidatePath("/admin/media");
    revalidatePath("/admin");
  } catch (e) {
    if (e instanceof ApiRequestError) return;
    throw e;
  }
  redirect("/admin/media?deleted=1");
}
