"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch, apiUpload, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import type { Media } from "@/lib/types";

export type MediaFormState = { error?: string; ok?: boolean };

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
