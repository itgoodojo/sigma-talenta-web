"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { apiFetch, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optStr, str } from "@/lib/form";
import type { Lead, LeadStatus } from "@/lib/types";

export type LeadFormState = { error?: string };
export type LeadActivityState = { error?: string };

const STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL",
  "CLOSED",
  "LOST",
  "SPAM",
] as const;

const leadUpdateSchema = z.object({
  status: z.enum(STATUSES),
  ownerId: z.string().uuid().nullable(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]),
  tags: z.array(z.string().trim().min(1).max(40)).max(20),
  followUpAt: z.string().datetime().nullable(),
  note: z.string().trim().max(5000).nullable(),
});

const leadActivitySchema = z.object({
  type: z.enum(["NOTE", "CALL", "EMAIL", "WHATSAPP", "TASK"]),
  body: z.string().trim().min(1, "Write a note first.").max(5000),
});

function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 20);
}

export async function updateLead(
  id: string,
  _prev: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  const followUpRaw = str(formData, "followUpAt").trim();
  let followUpAt: string | null = null;
  if (followUpRaw) {
    const date = new Date(followUpRaw);
    if (Number.isNaN(date.getTime())) {
      return { error: "Follow-up date is invalid." };
    }
    followUpAt = date.toISOString();
  }

  const note = str(formData, "note").trim();
  const parsed = leadUpdateSchema.safeParse({
    status: str(formData, "status"),
    ownerId: optStr(formData, "ownerId"),
    priority: str(formData, "priority") || "NORMAL",
    tags: parseTags(str(formData, "tags")),
    followUpAt,
    note: note || null,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const body: Record<string, unknown> = {
    status: parsed.data.status,
    ownerId: parsed.data.ownerId,
    priority: parsed.data.priority,
    tags: parsed.data.tags,
    followUpAt: parsed.data.followUpAt,
  };
  if (parsed.data.note) body.note = parsed.data.note;

  try {
    await apiFetch<Lead>(`/admin/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath("/admin");
  redirect(`/admin/leads/${id}?saved=1`);
}

export async function addLeadActivity(
  id: string,
  _prev: LeadActivityState,
  formData: FormData,
): Promise<LeadActivityState> {
  const parsed = leadActivitySchema.safeParse({
    type: str(formData, "type"),
    body: str(formData, "body"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid activity." };
  }
  try {
    await apiFetch(`/admin/leads/${id}/activities`, {
      method: "POST",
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

export type LeadMoveState = { ok?: boolean; error?: string };

/** Lightweight pipeline move used by the board; status side effects run server-side. */
export async function moveLeadStatus(
  id: string,
  status: LeadStatus,
): Promise<LeadMoveState> {
  const parsed = z.enum(STATUSES).safeParse(status);
  if (!parsed.success) return { error: "Choose a valid pipeline status." };
  try {
    await apiFetch<Lead>(`/admin/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: parsed.data }),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/leads");
  revalidatePath("/admin/leads/board");
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath("/admin");
  return { ok: true };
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
