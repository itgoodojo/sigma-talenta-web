import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { mediaUrl } from "@/lib/media";
import type { TeamMember } from "@/lib/types";
import { deleteTeamMember } from "@/actions/team";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DeleteButton } from "@/components/admin/delete-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = {
  title: "Team",
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function AdminTeamPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const session = await getSession();
  if (session?.role !== "SUPER_ADMIN") notFound();
  const sp = await searchParams;
  const { items: team } = await apiFetchList<TeamMember>("/admin/team?limit=50");

  const newBtn = (
    <Button asChild size="sm" className="h-9 rounded-full px-4">
      <Link href="/admin/team/new">New team member</Link>
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="Team"
        description="“Our team” on the About page (/en/about and /id/about). Company-level, not per brand."
        action={newBtn}
      />

      {sp.saved === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Saved. The About page has been revalidated.
        </p>
      )}
      {sp.deleted === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground"
        >
          Team member deleted.
        </p>
      )}

      {team.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No team members yet"
            description="Add the first team member — active people appear in “Our team” on the About page."
            action={newBtn}
          />
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Person</TableHead>
                <TableHead>Role (EN)</TableHead>
                <TableHead>Role (ID)</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {team.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                        {member.photoUrl ? (
                          <Image
                            src={mediaUrl(member.photoUrl)}
                            alt=""
                            width={96}
                            height={120}
                            unoptimized
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-heading text-xs font-semibold text-muted-foreground">
                            {initials(member.name)}
                          </span>
                        )}
                      </span>
                      <Link
                        href={`/admin/team/${member.id}`}
                        className="font-medium transition-colors hover:text-primary"
                      >
                        {member.name}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{member.roleEn}</TableCell>
                  <TableCell className="text-muted-foreground">{member.roleId}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {String(member.sortOrder).padStart(2, "0")}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={member.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full px-3.5"
                      >
                        <Link href={`/admin/team/${member.id}`}>Edit</Link>
                      </Button>
                      <DeleteButton
                        action={deleteTeamMember.bind(null, member.id)}
                        itemName={member.name}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
