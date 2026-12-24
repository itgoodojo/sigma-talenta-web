import type { Metadata } from "next";
import Image from "next/image";
import { apiFetchList } from "@/lib/api";
import { mediaUrl } from "@/lib/media";
import type { Media } from "@/lib/types";
import { deleteMedia } from "@/actions/media";
import { MediaUpload } from "@/components/admin/media-upload";
import { DeleteButton } from "@/components/admin/delete-button";
import { SimplePagination } from "@/components/admin/simple-pagination";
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
  searchParams: Promise<{ page?: string; saved?: string; deleted?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { items: media, meta } = await apiFetchList<Media>(
    `/admin/media?page=${page}&limit=12`,
  );

  return (
    <div>
      <PageHeader
        title="Media"
        description="Upload images for brand cards and pages. Paste the file URL into the image field of a brand."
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

      {media.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No files yet"
            description="Upload your first image to use it on the portal."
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
                      alt={m.fileName}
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
                <div className="mt-3.5 truncate text-sm font-medium text-secondary">
                  {m.fileName}
                </div>
                <div className="text-xs text-muted-foreground">{formatBytes(m.size)}</div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <a
                    href={mediaUrl(m.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Open
                  </a>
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
          />
        </>
      )}
    </div>
  );
}
