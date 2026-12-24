"use client";

import { useActionState, useRef } from "react";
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
import { formatDateTime } from "@/lib/admin";
import { BRAND_DOTS, brandLabel } from "@/lib/product-brand";
import { slugify } from "@/lib/slug";
import type { ArticleFormState } from "@/actions/articles";
import type { Article, ProductRef } from "@/lib/types";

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
  const slugTouchedRef = useRef(Boolean(initial));
  const isEdit = Boolean(initial);

  function suggestSlug(value: string) {
    if (slugTouchedRef.current) return;
    const slugInput = document.getElementById("slug") as HTMLInputElement | null;
    if (slugInput) slugInput.value = slugify(value);
  }

  return (
    <form action={formAction} className="space-y-6">
      <FormSection
        title="Article"
        description="Written here, published to the group portal blog (/en/blog and /id/blog)."
      >
        <FormGrid>
          <Field label="Title" htmlFor="title">
            <Input
              id="title"
              name="title"
              className="h-9 rounded-lg"
              defaultValue={initial?.title}
              onChange={(event) => suggestSlug(event.target.value)}
              maxLength={255}
              required
            />
          </Field>
          <Field
            label="Slug"
            htmlFor="slug"
            hint="Used in the article URL: /en/blog/&lt;slug&gt;. Lowercase letters, numbers, dashes."
          >
            <Input
              id="slug"
              name="slug"
              className="h-9 rounded-lg font-mono text-sm"
              defaultValue={initial?.slug}
              onChange={() => {
                slugTouchedRef.current = true;
              }}
              maxLength={255}
              required
            />
          </Field>
        </FormGrid>

        {!isEdit && isSuperAdmin ? (
          <Field
            label="Brand"
            htmlFor="productId"
            hint="Which brand owns this article. The group blog shows articles from every brand."
          >
            <NativeSelect
              id="productId"
              name="productId"
              defaultValue={defaultProductId ?? ""}
            >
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

        <Field
          label="Excerpt"
          htmlFor="excerpt"
          hint="Short summary shown on article cards (max 1000 characters)."
        >
          <Textarea
            id="excerpt"
            name="excerpt"
            rows={3}
            maxLength={1000}
            defaultValue={initial?.excerpt ?? ""}
          />
        </Field>

        <ImageField
          name="coverImage"
          label="Cover image"
          hint="PNG, JPG or WEBP up to 2 MB. A 16:9 image works best on cards and the article header."
          defaultValue={initial?.coverImage}
          aspect="cover"
          previewAlt={initial?.title ?? ""}
        />
      </FormSection>

      <FormSection title="Content">
        <Field
          label="Body (HTML)"
          htmlFor="content"
          hint="Basic HTML is allowed and sanitized on save: headings, paragraphs, lists, links, bold/italic, quotes."
        >
          <Textarea
            id="content"
            name="content"
            rows={18}
            maxLength={100000}
            defaultValue={initial?.content ?? ""}
            className="font-mono text-xs leading-6"
          />
        </Field>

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

      {state.error ? <FormError message={state.error} /> : null}
      <FormActions
        cancelHref="/admin/articles"
        pending={pending}
        submitLabel={isEdit ? "Save article" : "Create article"}
      />
    </form>
  );
}
