import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { apiFetch, apiFetchList } from "@/lib/api";
import { absoluteMediaUrl, mediaUrl } from "@/lib/media";
import type { Media } from "@/lib/types";
import { deleteMedia } from "@/actions/media";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MediaUpload } from "@/components/admin/media-upload";
import { MediaMetadataEditor } from "@/components/admin/media-metadata-editor";
import { CopyUrlButton } from "@/components/admin/media-copy-url";
import { DeleteButton } from "@/components/admin/delete-button";
import { SimplePagination } from "@/components/admin/simple-pagination";
import { NativeSelect } from "@/components/admin/form-controls";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = {
  title: "Media",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    saved?: string;
    deleted?: string;
    q?: string;
    folder?: string;
  }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const q = sp.q?.trim() ?? "";
  const folder = sp.folder ?? "";

  const query = new URLSearchParams({ page: String(page), limit: "12" });
  if (q) query.set("search", q);
  if (folder) query.set("folder", folder);
  const { items: media, meta } = await apiFetchList<Media>(
    `/admin/media?${query.toString()}`,
  );

  let folders: string[] = [];
  try {
    const folderData = await apiFetch<{
      folders: { folder: string; count: number }[];
    }>("/admin/media/folders");
    folders = folderData.folders.map((item) => item.folder);
  } catch {
    // Folder suggestions are optional; the filter still works without them.
    folders = [];
  }

  const hasFilters = Boolean(q || folder);

  return (
    <div>
      <PageHeader
        title="Media"
        description="Upload images for brand cards, articles and pages. Add alt text, folders and tags, then copy the public URL into any image field."
      />

      {sp.saved === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Uploaded.
        </p>
      )}
      {sp.deleted === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground"
        >
          File deleted.
        </p>
      )}

      <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Upload a file
        </p>
        <MediaUpload />
      </div>

      <form method="get" className="mt-5 flex flex-wrap items-end gap-2">
        <Input
          name="q"
          defaultValue={sp.q}
          placeholder="Search file name, alt text, folder"
          aria-label="Search media"
          className="h-9 w-full max-w-xs rounded-lg"
        />
        <NativeSelect
          name="folder"
          defaultValue={folder}
          aria-label="Filter by folder"
          className="h-9 w-auto"
        >
          <option value="">All folders</option>
          {folders.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </NativeSelect>
        <Button type="submit" variant="outline" size="sm" className="h-9 rounded-full px-4">
          Filter
        </Button>
        {hasFilters ? (
          <Button asChild variant="ghost" size="sm" className="h-9 rounded-full px-3">
            <Link href="/admin/media">Reset</Link>
          </Button>
        ) : null}
      </form>

      {media.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title={hasFilters ? "No media matches these filters" : "No files yet"}
            description={
              hasFilters
                ? "Try a different search or folder, or clear the filters."
                : "Upload your first image to use it on the portal."
            }
            action={
              hasFilters ? (
                <Button asChild variant="outline" size="sm" className="h-9 rounded-full px-4">
                  <Link href="/admin/media">Clear filters</Link>
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {media.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-border bg-card p-3 shadow-[0_1px_2px_rgba(18,51,44,0.04)] transition-colors hover:border-brand/40"
              >
                {m.mimeType.startsWith("image/") ? (
                  <div className="overflow-hidden rounded-xl bg-muted">
                    <Image
                      src={mediaUrl(m.url)}
                      alt={m.altText || m.fileName}
                      width={480}
                      height={360}
                      unoptimized
                      loading="eager"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-muted text-sm text-muted-foreground">
                    {m.mimeType}
                  </div>
                )}
                <div className="mt-3.5 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-secondary">
                      {m.fileName}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatBytes(m.size)}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-border bg-muted/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-foreground/70">
                    {m.folder || "general"}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 min-h-8 text-xs leading-4 text-muted-foreground">
                  {m.altText ? m.altText : "No alt text yet"}
                </p>
                {(m.tags ?? []).length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {m.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-accent/60 px-2 py-0.5 text-[10px] font-medium text-brand-deep"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : null}

                <MediaMetadataEditor media={m} folders={folders} />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={mediaUrl(m.url)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Open
                    </a>
                    <CopyUrlButton url={absoluteMediaUrl(m.url)} />
                  </div>
                  <DeleteButton action={deleteMedia.bind(null, m.id)} itemName={m.fileName} />
                </div>
              </div>
            ))}
          </div>
          <SimplePagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 1}
            total={meta?.total ?? null}
            basePath="/admin/media"
            params={{ q, folder }}
          />
        </>
      )}
    </div>
  );
}
