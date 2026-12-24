import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { createTeamMember } from "@/actions/team";
import { TeamForm } from "@/components/admin/team-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "New team member",
};

export default async function NewTeamMemberPage() {
  const session = await getSession();
  if (session?.role !== "SUPER_ADMIN") notFound();

  return (
    <AdminFormShell title="New team member" backHref="/admin/team">
      <TeamForm action={createTeamMember} />
    </AdminFormShell>
  );
}
