"use client";

import { useActionState, useRef, useState } from "react";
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
import { formatDateTime } from "@/lib/admin";
import { articleBodyHtml } from "@/lib/article-html";
import { BRAND_DOTS, brandLabel } from "@/lib/product-brand";
import { slugify } from "@/lib/slug";
import type { ArticleFormState } from "@/actions/articles";
import type { Article, ProductRef } from "@/lib/types";
import { cn } from "@/lib/utils";

type Lang = "en" | "id";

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
}: {
  action: (prev: ArticleFormState, formData: FormData) => Promise<ArticleFormState>;
  initial?: Article;
  products: ProductRef[];
  isSuperAdmin: boolean;
  defaultProductId?: string | null;
  currentBrandName?: string | null;
}) {
  const [state, formAction, pending] = useActionState(action, {} as ArticleFormState);
  const isEdit = Boolean(initial);
  const slugTouchedRef = useRef(Boolean(initial));

  const [lang, setLang] = useState<Lang>("en");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [titleEn, setTitleEn] = useState(initial?.title ?? "");
  const [titleId, setTitleId] = useState(initial?.titleId ?? "");
  const [excerptEn, setExcerptEn] = useState(initial?.excerpt ?? "");
  const [excerptId, setExcerptId] = useState(initial?.excerptId ?? "");
  const [contentEn, setContentEn] = useState(articleBodyHtml(initial?.content) ?? "");
  const [contentId, setContentId] = useState(articleBodyHtml(initial?.contentId) ?? "");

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

      <FormSection
        title="Publishing"
        description="Where the article appears: the group blog (/en/blog and /id/blog) shows published articles from every brand."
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

        <FormGrid>
          <Field
            label="Status"
            htmlFor="status"
            hint="Publishing sets the publish date automatically the first time."
          >
            <NativeSelect id="status" name="status" defaultValue={initial?.status ?? "DRAFT"}>
              <option value="DRAFT">Draft — hidden from the public site</option>
              <option value="PUBLISHED">Published — visible on /blog</option>
              <option value="ARCHIVED">Archived — hidden, kept for records</option>
            </NativeSelect>
          </Field>
          {initial?.publishedAt ? (
            <Field label="Published at" hint="Set automatically when the article is published.">
              <div className="flex h-9 items-center rounded-lg border border-border bg-muted/40 px-3 text-sm text-foreground/80">
                {formatDateTime(initial.publishedAt)}
              </div>
            </Field>
          ) : null}
        </FormGrid>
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

      {state.error ? <FormError message={state.error} /> : null}
      <FormActions
        cancelHref="/admin/articles"
        pending={pending}
        submitLabel={isEdit ? "Save article" : "Create article"}
      />
    </form>
  );
}
