"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, MessageSquareWarning, Send, Undo2 } from "lucide-react";
import {
  reviewArticle,
  submitArticleForReview,
  withdrawArticleReview,
} from "@/actions/articles";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Field, FormError } from "@/components/admin/form-controls";
import type {
  AdminRole,
  ArticleReviewStatus,
  ArticleStatus,
} from "@/lib/types";
import { cn } from "@/lib/utils";

function formatWib(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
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

const REVIEW_BADGE: Record<ArticleReviewStatus, { label: string; className: string }> = {
  NONE: {
    label: "Not submitted",
    className: "bg-muted text-muted-foreground ring-border",
  },
  PENDING: {
    label: "In review",
    className: "bg-indigo-500/10 text-indigo-700 ring-indigo-600/20 dark:text-indigo-300",
  },
  CHANGES_REQUESTED: {
    label: "Changes requested",
    className: "bg-amber-500/10 text-amber-800 ring-amber-600/25 dark:text-amber-200",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300",
  },
};

type PendingAction = "submit" | "withdraw" | "approve" | "changes" | null;

export function ArticleReviewPanel({
  articleId,
  slug,
  role,
  status,
  reviewStatus,
  reviewNote,
  submittedAt,
  reviewedAt,
  authorName,
}: {
  articleId: string;
  slug: string;
  role: AdminRole;
  status: ArticleStatus;
  reviewStatus: ArticleReviewStatus;
  reviewNote: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  authorName?: string | null;
}) {
  const isAuthor = role === "AUTHOR";
  const canReview =
    role === "EDITOR" || role === "PRODUCT_ADMIN" || role === "SUPER_ADMIN";
  const [, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const pending = pendingAction !== null;
  const badge = REVIEW_BADGE[reviewStatus] ?? REVIEW_BADGE.NONE;
  const submittedLabel = formatWib(submittedAt);
  const reviewedLabel = formatWib(reviewedAt);

  function runSubmit() {
    setError(null);
    setPendingAction("submit");
    startTransition(async () => {
      const res = await submitArticleForReview(articleId, slug);
      if (res?.error) {
        setError(res.error);
        setPendingAction(null);
      }
    });
  }

  function runWithdraw() {
    setError(null);
    setPendingAction("withdraw");
    startTransition(async () => {
      const res = await withdrawArticleReview(articleId, slug);
      if (res?.error) {
        setError(res.error);
        setPendingAction(null);
      }
    });
  }

  function runReview(decision: "APPROVE" | "REQUEST_CHANGES") {
    setError(null);
    if (decision === "REQUEST_CHANGES" && note.trim().length < 3) {
      setError("Please add a review note (at least 3 characters) before requesting changes.");
      return;
    }
    setPendingAction(decision === "APPROVE" ? "approve" : "changes");
    startTransition(async () => {
      const res = await reviewArticle(articleId, slug, decision, note);
      if (res?.error) {
        setError(res.error);
        setPendingAction(null);
      }
    });
  }

  return (
    <section
      className="mt-8 border-t border-border pt-6"
      aria-labelledby="review-panel-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="review-panel-title"
            className="font-heading text-lg font-semibold text-secondary"
          >
            Review status
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-5 text-muted-foreground">
            {isAuthor
              ? "Save your draft, then submit it for review. An editor or admin will approve and publish it or request changes."
              : "Pending author submissions appear here. Approving publishes the article immediately; requesting changes sends a required note back to the author."}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset",
            badge.className,
          )}
        >
          {badge.label}
        </span>
      </div>

      {isAuthor ? (
        status === "PUBLISHED" ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-600/20 bg-emerald-500/10 p-3.5 text-sm text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p>
              Published{reviewedLabel ? ` · reviewed ${reviewedLabel}` : ""}. Only an editor or
              admin can edit or unpublish this article now.
            </p>
          </div>
        ) : status !== "DRAFT" ? (
          <p className="mt-4 rounded-xl border border-border/70 bg-muted/20 p-3.5 text-sm text-muted-foreground">
            This article is archived and cannot be edited by authors.
          </p>
        ) : reviewStatus === "PENDING" ? (
          <div className="mt-4 rounded-xl border border-indigo-600/25 bg-indigo-500/10 p-3.5">
            <p className="text-sm font-medium text-indigo-900 dark:text-indigo-200">
              In review{submittedLabel ? ` — submitted ${submittedLabel}` : ""}
            </p>
            <p className="mt-1 text-xs leading-5 text-indigo-900/80 dark:text-indigo-200/80">
              The article is locked while an editor or admin reviews it. Withdraw the
              submission if you need to make more edits.
            </p>
            <div className="mt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={runWithdraw}
                className="h-9 rounded-full px-4"
              >
                <Undo2 aria-hidden className="size-3.5" />
                {pendingAction === "withdraw" ? "Withdrawing…" : "Withdraw submission"}
              </Button>
            </div>
          </div>
        ) : reviewStatus === "CHANGES_REQUESTED" ? (
          <div className="mt-4 rounded-xl border border-amber-600/30 bg-amber-500/10 p-3.5">
            <p className="flex items-center gap-1.5 text-sm font-medium text-amber-900 dark:text-amber-200">
              <MessageSquareWarning aria-hidden className="size-4" />
              Changes requested{reviewedLabel ? ` · ${reviewedLabel}` : ""}
            </p>
            {reviewNote ? (
              <blockquote className="mt-2 rounded-lg border-l-2 border-amber-600/50 bg-background/60 px-3 py-2 text-xs leading-5 text-foreground/85">
                {reviewNote}
              </blockquote>
            ) : null}
            <p className="mt-2 text-xs leading-5 text-amber-900/80 dark:text-amber-200/80">
              Edit and save the draft above, then submit it again for review.
            </p>
            <div className="mt-3">
              <Button
                type="button"
                size="sm"
                disabled={pending}
                onClick={runSubmit}
                className="h-9 rounded-full px-4"
              >
                <Send aria-hidden className="size-3.5" />
                {pendingAction === "submit" ? "Submitting…" : "Submit for review"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-border/70 bg-muted/20 p-3.5">
            <p className="text-xs leading-5 text-muted-foreground">
              {status === "DRAFT"
                ? "This draft has not been submitted yet. Save your changes above, then submit it for review when ready."
                : "No review has been submitted for this article."}
            </p>
            {status === "DRAFT" ? (
              <div className="mt-3">
                <Button
                  type="button"
                  size="sm"
                  disabled={pending}
                  onClick={runSubmit}
                  className="h-9 rounded-full px-4"
                >
                  <Send aria-hidden className="size-3.5" />
                  {pendingAction === "submit" ? "Submitting…" : "Submit for review"}
                </Button>
              </div>
            ) : null}
          </div>
        )
      ) : canReview ? (
        reviewStatus === "PENDING" ? (
          <div className="mt-4 rounded-xl border border-indigo-600/25 bg-indigo-500/10 p-3.5">
            <p className="text-sm font-medium text-indigo-900 dark:text-indigo-200">
              Pending review
              {authorName ? ` — ${authorName}` : ""}
              {submittedLabel ? ` · submitted ${submittedLabel}` : ""}
            </p>
            <form
              className="mt-3 space-y-3"
              onSubmit={(event) => event.preventDefault()}
            >
              <Field
                label="Review note"
                htmlFor="review-note"
                hint="Required when requesting changes (at least 3 characters); optional when approving."
              >
                <Textarea
                  id="review-note"
                  name="note"
                  rows={3}
                  maxLength={2000}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  className="min-h-20 rounded-lg bg-background/70"
                  placeholder="Tell the author what to change, or add an approval note…"
                />
              </Field>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={pending}
                  onClick={() => runReview("APPROVE")}
                  className="h-9 rounded-full px-4"
                >
                  <CheckCircle2 aria-hidden className="size-3.5" />
                  {pendingAction === "approve" ? "Publishing…" : "Approve & publish"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  onClick={() => runReview("REQUEST_CHANGES")}
                  className="h-9 rounded-full px-4"
                >
                  <MessageSquareWarning aria-hidden className="size-3.5" />
                  {pendingAction === "changes" ? "Sending…" : "Request changes"}
                </Button>
              </div>
            </form>
          </div>
        ) : reviewStatus === "CHANGES_REQUESTED" ? (
          <div className="mt-4 rounded-xl border border-amber-600/30 bg-amber-500/10 p-3.5 text-sm text-amber-900 dark:text-amber-200">
            <p className="font-medium">
              Changes requested{reviewedLabel ? ` · ${reviewedLabel}` : ""}
            </p>
            {reviewNote ? (
              <blockquote className="mt-2 rounded-lg border-l-2 border-amber-600/50 bg-background/60 px-3 py-2 text-xs leading-5 text-foreground/85">
                {reviewNote}
              </blockquote>
            ) : null}
            <p className="mt-2 text-xs opacity-80">Waiting for the author to resubmit.</p>
          </div>
        ) : reviewStatus === "APPROVED" ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-600/20 bg-emerald-500/10 p-3.5 text-sm text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p>
              Approved{reviewedLabel ? ` · ${reviewedLabel}` : ""}. The article is published; you
              can still edit it from the form above.
            </p>
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-border/70 bg-muted/20 p-3.5 text-sm text-muted-foreground">
            No review has been submitted. Editors and admins can publish directly from the
            Publishing section above.
          </p>
        )
      ) : null}

      {error ? (
        <div className="mt-3">
          <FormError message={error} />
        </div>
      ) : null}
    </section>
  );
}
