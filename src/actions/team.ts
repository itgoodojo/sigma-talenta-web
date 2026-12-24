"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optInt, optStr, str } from "@/lib/form";
import type { TeamMember } from "@/lib/types";

const teamSchema = z.object({
  name: z.string().min(1, "Name is required").max(150),
  roleEn: z.string().min(1, "Role (English) is required").max(150),
  roleId: z.string().min(1, "Role (Bahasa Indonesia) is required").max(150),
  photoUrl: z.string().max(500).nullable(),
  sortOrder: z.number().int(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export type TeamFormState = { error?: string };

function teamInput(formData: FormData) {
  return {
    name: str(formData, "name"),
    roleEn: str(formData, "roleEn"),
    roleId: str(formData, "roleId"),
    photoUrl: optStr(formData, "photoUrl"),
    sortOrder: optInt(formData, "sortOrder") ?? 0,
    status: str(formData, "status") || "ACTIVE",
  };
}

function revalidateTeam() {
  revalidatePath("/admin/team");
  revalidatePath("/admin");
  revalidateTag("team", { expire: 0 });
  for (const locale of ["en", "id"]) {
    revalidatePath(`/${locale}/about`);
  }
}

export async function createTeamMember(
  _prev: TeamFormState,
  formData: FormData,
): Promise<TeamFormState> {
  const parsed = teamSchema.safeParse(teamInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<TeamMember>("/admin/team", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateTeam();
  redirect("/admin/team?saved=1");
}

export async function updateTeamMember(
  id: string,
  _prev: TeamFormState,
  formData: FormData,
): Promise<TeamFormState> {
  const parsed = teamSchema.safeParse(teamInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<TeamMember>(`/admin/team/${id}`, {
      method: "PUT",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidateTeam();
  redirect("/admin/team?saved=1");
}

export async function deleteTeamMember(id: string) {
  await apiFetch(`/admin/team/${id}`, { method: "DELETE" });
  revalidateTeam();
  redirect("/admin/team?deleted=1");
}
