import type { Metadata } from "next";
import { createChapter } from "@/actions/chapters";
import { ChapterForm } from "@/components/admin/chapter-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "New division",
};

export default function NewChapterPage() {
  return (
    <AdminFormShell title="New division" backHref="/admin/chapters">
      <ChapterForm action={createChapter} />
    </AdminFormShell>
  );
}
