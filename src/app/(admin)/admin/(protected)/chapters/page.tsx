import type { Metadata } from "next";
import Link from "next/link";
import { apiFetchList } from "@/lib/api";
import type { Chapter } from "@/lib/types";
import { deleteChapter } from "@/actions/chapters";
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
  title: "Divisions",
};

const ACCENT_LABELS: Record<string, string> = {
  brass: "Professional (blue & gold)",
  steel: "Manpower (red & blue)",
  terracotta: "Hospitality (aqua & blue)",
};

export default async function AdminChaptersPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const sp = await searchParams;
  const { items: chapters } = await apiFetchList<Chapter>(
    "/admin/chapters?limit=50",
  );

  const newBtn = (
    <Button asChild size="sm" className="h-9 rounded-full px-4">
      <Link href="/admin/chapters/new">New division</Link>
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="Divisions"
        description="The three divisions of the company — Professional, Manpower and Hospitality. Edit the summary shown on sigma-talenta.com."
        action={newBtn}
      />

      {sp.saved === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700"
        >
          Saved. The public portal has been revalidated.
        </p>
      )}
      {sp.deleted === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground"
        >
          Division deleted.
        </p>
      )}

      {chapters.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No divisions yet"
            description="Create the first division to show it on the portal."
            action={newBtn}
          />
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Division</TableHead>
                <TableHead>Accent</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {chapters.map((chapter) => (
                <TableRow key={chapter.id}>
                  <TableCell>
                    <Link
                      href={`/admin/chapters/${chapter.id}`}
                      className="font-medium transition-colors hover:text-primary"
                    >
                      {chapter.name}
                    </Link>
                    <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                      /{chapter.slug}
                      {chapter.productCode ? ` · ${chapter.productCode}` : ""}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {ACCENT_LABELS[chapter.accent] ?? chapter.accent}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {String(chapter.sortOrder).padStart(2, "0")}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={chapter.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full px-3.5"
                      >
                        <Link href={`/admin/chapters/${chapter.id}`}>Edit</Link>
                      </Button>
                      <DeleteButton
                        action={deleteChapter.bind(null, chapter.id, chapter.slug)}
                        itemName={chapter.name}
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
