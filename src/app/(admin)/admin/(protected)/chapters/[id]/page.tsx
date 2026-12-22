import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, ApiRequestError } from "@/lib/api";
import type { Chapter } from "@/lib/types";
import { updateChapter } from "@/actions/chapters";
import { ChapterForm } from "@/components/admin/chapter-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Edit division",
};

export default async function EditChapterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let chapter: Chapter;
  try {
    chapter = await apiFetch<Chapter>(`/admin/chapters/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && e.status === 404) notFound();
    throw e;
  }

  return (
    <AdminFormShell title="Edit division" backHref="/admin/chapters">
      <ChapterForm action={updateChapter.bind(null, id)} initial={chapter} />
    </AdminFormShell>
  );
}
