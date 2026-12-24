import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, ApiRequestError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { TeamMember } from "@/lib/types";
import { updateTeamMember } from "@/actions/team";
import { TeamForm } from "@/components/admin/team-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Edit team member",
};

export default async function EditTeamMemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (session?.role !== "SUPER_ADMIN") notFound();

  let member: TeamMember;
  try {
    member = await apiFetch<TeamMember>(`/admin/team/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && e.status === 404) notFound();
    throw e;
  }

  return (
    <AdminFormShell title="Edit team member" backHref="/admin/team">
      <TeamForm action={updateTeamMember.bind(null, id)} initial={member} />
    </AdminFormShell>
  );
}
