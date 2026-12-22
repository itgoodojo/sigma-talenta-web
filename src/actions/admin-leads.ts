"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { apiFetch, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optStr, str } from "@/lib/form";
import type { Lead } from "@/lib/types";

export type LeadFormState = { error?: string };

const leadUpdateSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"]),
  adminNote: z.string().max(5000).nullable(),
});

export async function updateLead(
  id: string,
  _prev: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  const parsed = leadUpdateSchema.safeParse({
    status: str(formData, "status"),
    adminNote: optStr(formData, "adminNote"),
  });
  if (!parsed.success) {
    return { error: "Choose a valid status." };
  }
  try {
    await apiFetch<Lead>(`/admin/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath("/admin");
  redirect(`/admin/leads/${id}?saved=1`);
}

export async function deleteLead(id: string) {
  try {
    await apiFetch(`/admin/leads/${id}`, { method: "DELETE" });
    revalidatePath("/admin/leads");
    revalidatePath("/admin");
  } catch (e) {
    if (e instanceof ApiRequestError) return;
    throw e;
  }
  redirect("/admin/leads?deleted=1");
}
