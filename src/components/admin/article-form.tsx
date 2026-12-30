"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FormActions,
  FormError,
  FormGrid,
  FormSection,
  NativeSelect,
} from "@/components/admin/form-controls";
import { ImageField } from "@/components/admin/image-field";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { articleBodyHtml } from "@/lib/article-html";
import { BRAND_DOTS, brandLabel } from "@/lib/product-brand";
import { slugify } from "@/lib/slug";
import {
  generatePreviewToken,
  type ArticleFormState,
} from "@/actions/articles";
import type { AdminRole, Article, ArticleStatus, ProductRef } from "@/lib/types";
import { cn } from "@/lib/utils";

type Lang = "en" | "id";

/** Render an ISO instant as a WIB (UTC+7) datetime-local value deterministically. */
function toWibInputValue(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${wib.getUTCFullYear()}-${pad(wib.getUTCMonth() + 1)}-${pad(wib.getUTCDate())}T${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())}`;
}

/** Treat a datetime-local value as WIB and return its UTC ISO string. */
function fromWibInputValue(local: string): string {
  if (!local) return "";
  const date = new Date(`${local}:00+07:00`);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function hasBody(html: string): boolean {
  const text = html.replace(/<[^>]*>/g, "").trim();
  return text.length > 0 || /<img\b/i.test(html);
}

export function ArticleForm({
  action,
  initial,
  products,
  isSuperAdmin,
  defaultProductId,
  currentBrandName,
  role,
}: {
  action: (prev: ArticleFormState, formData: FormData) => Promise<ArticleFormState>;
  initial?: Article;
  products: ProductRef[];
  isSuperAdmin: boolean;
  defaultProductId?: string | null;
  currentBrandName?: string | null;
  role: AdminRole;
}) {
  const [state, formAction, pending] = useActionState(action, {} as ArticleFormState);
  const isEdit = Boolean(initial);
  const canPublish = role !== "AUTHOR";
  const authorLocked =
    role === "AUTHOR" &&
    Boolean(initial) &&
    (initial?.reviewStatus === "PENDING" || initial?.status !== "DRAFT");
  const slugTouchedRef = useRef(Boolean(initial));

  const [lang, setLang] = useState<Lang>("en");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [titleEn, setTitleEn] = useState(initial?.title ?? "");
  const [titleId, setTitleId] = useState(initial?.titleId ?? "");
  const [excerptEn, setExcerptEn] = useState(initial?.excerpt ?? "");
  const [excerptId, setExcerptId] = useState(initial?.excerptId ?? "");
  const [contentEn, setContentEn] = useState(articleBodyHtml(initial?.content) ?? "");
  const [contentId, setContentId] = useState(articleBodyHtml(initial?.contentId) ?? "");

  const [status, setStatus] = useState<ArticleStatus>(initial?.status ?? "DRAFT");
  const [schedule, setSchedule] = useState(() =>
    toWibInputValue(initial?.publishedAt ?? null),
  );
  const publishedIso = status === "PUBLISHED" ? fromWibInputValue(schedule) : "";

  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoTitleId, setSeoTitleId] = useState(initial?.seoTitleId ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [seoDescriptionId, setSeoDescriptionId] = useState(
    initial?.seoDescriptionId ?? "",
  );

  const [previewPending, startPreview] = useTransition();
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  function handlePreview() {
    if (!initial?.id) return;
    setPreviewError(null);
    // Open the tab synchronously so popup blockers allow it; navigate once the
    // token comes back from the server action.
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;
    startPreview(async () => {
      const res = await generatePreviewToken(initial.id);
      if (res.error || !res.previewToken) {
        if (popup) popup.close();
        setPreviewError(res.error ?? "Could not create a preview link.");
        return;
      }
      const url = `/en/blog/preview/${res.previewToken}`;
      setPreviewUrl(url);
      if (popup) popup.location.replace(url);
    });
  }

  const enFilled = titleEn.trim().length > 0;
  const idFilled =
    titleId.trim().length > 0 || excerptId.trim().length > 0 || hasBody(contentId);

  return (
    <form action={formAction} className="space-y-6">
      {/* Hidden canonical inputs: both languages always submit, whichever tab is open. */}
      <input type="hidden" name="title" value={titleEn} />
      <input type="hidden" name="titleId" value={titleId} />
      <input type="hidden" name="excerpt" value={excerptEn} />
      <input type="hidden" name="excerptId" value={excerptId} />
      <input type="hidden" name="content" value={contentEn} />
      <input type="hidden" name="contentId" value={contentId} />
      <input type="hidden" name="publishedAt" value={publishedIso} />

      <FormSection
        title="Publishing"
        description="Where the article appears: the group blog (/en/blog and /id/blog) shows published articles from every brand. A future publish time schedules the article — it stays hidden from the public site until then."
      >
        <FormGrid>
          <Field
            label="Slug"
            htmlFor="slug"
            hint="Used in the article URL: /en/blog/&lt;slug&gt; and /id/blog/&lt;slug&gt;. Lowercase letters, numbers, dashes."
          >
            <Input
              id="slug"
              name="slug"
              className="h-9 rounded-lg font-mono text-sm"
              value={slug}
              onChange={(event) => {
                slugTouchedRef.current = true;
                setSlug(event.target.value);
              }}
              maxLength={255}
              required
            />
          </Field>

          {!isEdit && isSuperAdmin ? (
            <Field
              label="Brand"
              htmlFor="productId"
              hint="Which brand owns this article. The group blog shows articles from every brand."
            >
              <NativeSelect id="productId" name="productId" defaultValue={defaultProductId ?? ""}>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {brandLabel(product)}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          ) : (
            <Field
              label="Brand"
              hint={
                isEdit
                  ? "Brand cannot be changed after the article is created."
                  : "Articles you create belong to your own brand."
              }
            >
              <div className="flex h-9 items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 text-sm text-foreground/80">
                <span
                  aria-hidden
                  className={`size-1.5 rounded-full ${BRAND_DOTS[initial?.product?.code ?? ""] ?? "bg-brand"}`}
                />
                {initial?.product
                  ? brandLabel(initial.product)
                  : (currentBrandName ?? "Your brand")}
              </div>
            </Field>
          )}
        </FormGrid>

        <ImageField
          name="coverImage"
          label="Cover image"
          hint="PNG, JPG or WEBP up to 2 MB. A 16:9 image works best on cards and the article header."
          defaultValue={initial?.coverImage}
          aspect="cover"
          previewAlt={initial?.title ?? ""}
        />

        {canPublish ? (
          <FormGrid>
            <Field
              label="Status"
              htmlFor="status"
              hint="Published uses the publish time below: now, or a future date to schedule."
            >
              <NativeSelect
                id="status"
                name="status"
                value={status}
                onChange={(event) => setStatus(event.target.value as ArticleStatus)}
              >
                <option value="DRAFT">Draft — hidden from the public site</option>
                <option value="PUBLISHED">
                  Published — visible on /blog (scheduled when publish time is in the future)
                </option>
                <option value="ARCHIVED">Archived — hidden, kept for records</option>
              </NativeSelect>
            </Field>
            {status === "PUBLISHED" ? (
              <Field
                label="Publish time (WIB)"
                htmlFor="published-at"
                hint="Leave empty to publish now. A future date/time schedules the article: hidden from /blog and its public URL until then."
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    id="published-at"
                    type="datetime-local"
                    value={schedule}
                    onChange={(event) => setSchedule(event.target.value)}
                    className="h-9 min-w-0 flex-1 rounded-lg"
                  />
                  {schedule ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSchedule("")}
                      className="h-9 shrink-0 rounded-full px-3 text-xs"
                    >
                      Publish now
                    </Button>
                  ) : null}
                </div>
              </Field>
            ) : null}
          </FormGrid>
        ) : (
          <>
            <input type="hidden" name="status" value="DRAFT" />
            <p className="rounded-xl border border-border/70 bg-muted/20 px-3.5 py-3 text-xs leading-5 text-muted-foreground">
              Draft only — authors save drafts and submit them for review. An editor or admin
              will approve and publish the article. Check the Review status panel below the
              form once the draft is saved.
            </p>
          </>
        )}

        {isEdit && initial?.id ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-border/70 bg-muted/20 px-3.5 py-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={previewPending}
              onClick={handlePreview}
              className="h-9 rounded-full px-4"
            >
              <ExternalLink aria-hidden className="size-3.5" />
              {previewPending ? "Creating preview…" : "Preview draft"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Private noindex link — works for drafts, archived, and scheduled articles.
            </p>
            {previewUrl ? (
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-brand-deep underline underline-offset-2 hover:text-ink"
              >
                Open preview
              </a>
            ) : null}
            {previewError ? <FormError message={previewError} /> : null}
          </div>
        ) : null}
      </FormSection>

      <FormSection
        title="Content"
        description="Write the article in English and Bahasa Indonesia. Each locale shows its own version; empty Indonesian fields fall back to English."
      >
        <div role="tablist" aria-label="Article language" className="flex flex-wrap gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={lang === "en"}
            onClick={() => setLang("en")}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              lang === "en"
                ? "border-brand bg-brand text-primary-foreground"
                : "border-border text-foreground/75 hover:border-brand/50 hover:text-foreground",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-1.5 rounded-full",
                enFilled ? "bg-emerald-400" : lang === "en" ? "bg-white/40" : "bg-muted-foreground/40",
              )}
            />
            English
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lang === "id"}
            onClick={() => setLang("id")}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              lang === "id"
                ? "border-brand bg-brand text-primary-foreground"
                : "border-border text-foreground/75 hover:border-brand/50 hover:text-foreground",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-1.5 rounded-full",
                idFilled ? "bg-emerald-400" : lang === "id" ? "bg-white/40" : "bg-muted-foreground/40",
              )}
            />
            Bahasa Indonesia
            {!idFilled ? <span className="text-[10px] font-normal opacity-80">(optional)</span> : null}
          </button>
        </div>

        {lang === "en" ? (
          <div className="space-y-4">
            <Field label="Title (English)" htmlFor="title-en" hint="Required.">
              <Input
                id="title-en"
                value={titleEn}
                onChange={(event) => {
                  const value = event.target.value;
                  setTitleEn(value);
                  if (!slugTouchedRef.current) setSlug(slugify(value));
                }}
                className="h-9 rounded-lg"
                maxLength={255}
                required
              />
            </Field>
            <Field
              label="Excerpt (English)"
              htmlFor="excerpt-en"
              hint="Short summary shown on article cards (max 1000 characters)."
            >
              <Textarea
                id="excerpt-en"
                rows={3}
                maxLength={1000}
                value={excerptEn}
                onChange={(event) => setExcerptEn(event.target.value)}
              />
            </Field>
            <Field
              label="Content (English)"
              hint="Rich text: headings, bold/italic, lists, quotes, links and inline images."
            >
              <RichTextEditor
                key="editor-en"
                value={contentEn}
                onChange={setContentEn}
                ariaLabel="Article content (English)"
              />
            </Field>
          </div>
        ) : (
          <div className="space-y-4">
            {!idFilled ? (
              <p className="rounded-lg border border-amber-600/25 bg-amber-500/10 px-3 py-2 text-xs leading-5 text-amber-800 dark:text-amber-200">
                Indonesian fields are empty — /id visitors will see the English version
                (fallback).
              </p>
            ) : null}
            <Field
              label="Title (Bahasa Indonesia)"
              htmlFor="title-id"
              hint="Optional. Falls back to the English title when empty."
            >
              <Input
                id="title-id"
                value={titleId}
                onChange={(event) => setTitleId(event.target.value)}
                className="h-9 rounded-lg"
                maxLength={255}
              />
            </Field>
            <Field
              label="Excerpt (Bahasa Indonesia)"
              htmlFor="excerpt-id"
              hint="Optional. Falls back to the English excerpt when empty."
            >
              <Textarea
                id="excerpt-id"
                rows={3}
                maxLength={1000}
                value={excerptId}
                onChange={(event) => setExcerptId(event.target.value)}
              />
            </Field>
            <Field
              label="Content (Bahasa Indonesia)"
              hint="Optional. Falls back to the English content when empty."
            >
              <RichTextEditor
                key="editor-id"
                value={contentId}
                onChange={setContentId}
                ariaLabel="Article content (Bahasa Indonesia)"
              />
            </Field>
          </div>
        )}
      </FormSection>

      <FormSection
        title="SEO & social sharing"
        description="Optional overrides for search and social metadata. Empty fields fall back to the article title/excerpt; Indonesian SEO falls back to English SEO first, then the Indonesian title/excerpt."
      >
        <FormGrid>
          <Field
            label="Meta title (English)"
            htmlFor="seo-title"
            hint="Max 255 characters. Fallback: article title."
          >
            <Input
              id="seo-title"
              name="seoTitle"
              value={seoTitle}
              onChange={(event) => setSeoTitle(event.target.value)}
              className="h-9 rounded-lg"
              maxLength={255}
              placeholder={titleEn || "Defaults to the article title"}
            />
          </Field>
          <Field
            label="Meta title (Bahasa Indonesia)"
            htmlFor="seo-title-id"
            hint="Optional. Fallback: English meta title, then localized title."
          >
            <Input
              id="seo-title-id"
              name="seoTitleId"
              value={seoTitleId}
              onChange={(event) => setSeoTitleId(event.target.value)}
              className="h-9 rounded-lg"
              maxLength={255}
              placeholder={titleId || titleEn || "Defaults to the article title"}
            />
          </Field>
          <Field
            label="Meta description (English)"
            htmlFor="seo-description"
            hint="Max 1000 characters. Fallback: excerpt, then title."
          >
            <Textarea
              id="seo-description"
              name="seoDescription"
              rows={2}
              value={seoDescription}
              onChange={(event) => setSeoDescription(event.target.value)}
              maxLength={1000}
              className="min-h-16 rounded-lg"
              placeholder={excerptEn || "Defaults to the excerpt or title"}
            />
          </Field>
          <Field
            label="Meta description (Bahasa Indonesia)"
            htmlFor="seo-description-id"
            hint="Optional. Fallback: English meta description, then localized excerpt/title."
          >
            <Textarea
              id="seo-description-id"
              name="seoDescriptionId"
              rows={2}
              value={seoDescriptionId}
              onChange={(event) => setSeoDescriptionId(event.target.value)}
              maxLength={1000}
              className="min-h-16 rounded-lg"
              placeholder={excerptId || excerptEn || "Defaults to the excerpt or title"}
            />
          </Field>
        </FormGrid>
        <ImageField
          name="ogImage"
          label="Social share image (OG)"
          hint="Optional 1200×630 PNG/JPG/WEBP up to 2 MB. Fallback: cover image, then the generated OG card."
          defaultValue={initial?.ogImage}
          aspect="cover"
          previewAlt={initial?.title ?? ""}
        />
      </FormSection>

      {state.error ? <FormError message={state.error} /> : null}
      {authorLocked ? (
        <p className="rounded-xl border border-border/70 bg-muted/20 px-4 py-3 text-xs leading-5 text-muted-foreground">
          {initial?.reviewStatus === "PENDING"
            ? "Editing is locked while the article is in review. Use Withdraw submission in the Review status section below to make changes."
            : "This article is published or archived; only an editor or admin can change it."}
        </p>
      ) : (
        <FormActions
          cancelHref="/admin/articles"
          pending={pending}
          submitLabel={
            isEdit
              ? canPublish
                ? "Save article"
                : "Save draft"
              : canPublish
                ? "Create article"
                : "Save draft"
          }
        />
      )}
    </form>
  );
}
