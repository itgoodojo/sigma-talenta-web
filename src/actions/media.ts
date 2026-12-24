"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch, apiUpload, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import type { Media } from "@/lib/types";

export type MediaFormState = { error?: string; ok?: boolean };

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
