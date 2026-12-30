"use client";

import { useActionState, useState } from "react";
import { History, RotateCcw } from "lucide-react";
import {
  restoreArticleRevision,
  type RevisionRestoreState,
} from "@/actions/articles";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/admin/form-controls";
import type { ArticleRevision } from "@/lib/types";

function formatWib(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const formatted = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date);
  return `${formatted} WIB`;
}

function RevisionRow({
  revision,
  index,
  articleId,
  currentSlug,
}: {
  revision: ArticleRevision;
  index: number;
  articleId: string;
  currentSlug: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(
    restoreArticleRevision.bind(null, articleId, currentSlug, revision.id),
    {} as RevisionRestoreState,
  );
  const snapshot = revision.snapshot;
  const title = snapshot.title || "(untitled)";
  const titleId = snapshot.titleId?.trim();

  return (
    <li className="rounded-xl border border-border/70 bg-muted/15 p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground">
            Revision #{index + 1} · {formatWib(revision.createdAt)}
          </p>
          <p className="mt-1 truncate text-sm font-medium text-secondary">{title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Status {snapshot.status}
            {titleId ? ` · ID: ${titleId}` : ""}
            {snapshot.slug ? ` · /${snapshot.slug}` : ""}
          </p>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
            {snapshot.excerpt || snapshot.seoDescription || "No excerpt in this version."}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Saved by {revision.editor?.name ?? "Unknown editor"}
          </p>
        </div>
        {!confirming ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setConfirming(true)}
            className="h-8 shrink-0 rounded-full px-3.5"
          >
            <RotateCcw aria-hidden className="size-3.5" />
            Restore
          </Button>
        ) : null}
      </div>

      {confirming ? (
        <form
          action={formAction}
          className="mt-3 rounded-lg border border-amber-600/25 bg-amber-500/10 p-3"
        >
          <p className="text-xs leading-5 text-amber-900 dark:text-amber-200">
            Restore this version? The current content will be saved as a new revision
            first, then replaced with this snapshot.
          </p>
          {state.error ? (
            <div className="mt-2">
              <FormError message={state.error} />
            </div>
          ) : null}
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <Button
              type="submit"
              size="sm"
              disabled={pending}
              className="h-8 rounded-full px-4"
            >
              {pending ? "Restoring…" : "Confirm restore"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={pending}
              onClick={() => setConfirming(false)}
              className="h-8 rounded-full px-3"
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : null}
    </li>
  );
}

export function ArticleRevisionsPanel({
  articleId,
  currentSlug,
  revisions,
}: {
  articleId: string;
  currentSlug: string;
  revisions: ArticleRevision[];
}) {
  return (
    <section
      className="mt-8 border-t border-border pt-6"
      aria-labelledby="revision-history-title"
    >
      <div className="flex items-start gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-brand-deep">
          <History aria-hidden className="size-4" />
        </span>
        <div>
          <h2
            id="revision-history-title"
            className="font-heading text-lg font-semibold text-secondary"
          >
            Revision history
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Every save stores the previous version (latest 20 kept). Restoring saves the
            current state first, so every restore stays reversible.
          </p>
        </div>
      </div>

      {revisions.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-muted-foreground">
          No revisions yet. The first update will create a snapshot of the current
          article.
        </p>
      ) : (
        <ol className="mt-4 space-y-3">
          {revisions.map((revision, index) => (
            <RevisionRow
              key={revision.id}
              revision={revision}
              index={index}
              articleId={articleId}
              currentSlug={currentSlug}
            />
          ))}
        </ol>
      )}
    </section>
  );
}
