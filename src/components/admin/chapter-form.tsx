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
import { slugify } from "@/lib/slug";
import type { ChapterFormState } from "@/actions/chapters";
import type { Chapter } from "@/lib/types";

const PRODUCT_CODES = ["PROFESSIONAL", "MANPOWER", "HOSPITALITY"] as const;
const ACCENTS = [
  { value: "brass", label: "Professional — gold" },
  { value: "steel", label: "Manpower — terracotta" },
  { value: "terracotta", label: "Hospitality — teal" },
];

export function ChapterForm({
  action,
  initial,
}: {
  action: (prev: ChapterFormState, formData: FormData) => Promise<ChapterFormState>;
  initial?: Chapter;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const slugTouchedRef = useRef(Boolean(initial));

  const suggestSlug = (value: string) => {
    if (slugTouchedRef.current) return;
    const slug = document.getElementById("slug") as HTMLInputElement | null;
    if (slug) slug.value = slugify(value);
  };

  return (
    <form action={formAction} className="space-y-6">
      <FormSection
        title="Basics"
        description="How the brand is named everywhere on the portal. Use the short form, e.g. Sigma Professional."
      >
        <FormGrid>
          <Field label="Name" htmlFor="name">
            <Input
              id="name"
              name="name"
              className="h-9 rounded-lg"
              defaultValue={initial?.name}
              onChange={(event) => suggestSlug(event.target.value)}
              required
            />
          </Field>
          <Field
            label="Slug"
            htmlFor="slug"
            hint="Used in the URL: /en/&lt;slug&gt;. Lowercase letters, numbers, dashes."
          >
            <Input
              id="slug"
              name="slug"
              className="h-9 rounded-lg font-mono text-sm"
              defaultValue={initial?.slug}
              onChange={() => {
                slugTouchedRef.current = true;
              }}
              required
            />
          </Field>
        </FormGrid>
        <Field
          label="Tagline"
          htmlFor="tagline"
          hint="One short line shown under the brand name."
        >
          <Input
            id="tagline"
            name="tagline"
            className="h-9 rounded-lg"
            defaultValue={initial?.tagline ?? ""}
          />
        </Field>
        <FormGrid>
          <Field label="Status" htmlFor="status">
            <NativeSelect id="status" name="status" defaultValue={initial?.status ?? "ACTIVE"}>
              <option value="ACTIVE">Active — visible on the portal</option>
              <option value="INACTIVE">Inactive — hidden</option>
            </NativeSelect>
          </Field>
          <Field label="Sort order" htmlFor="sortOrder" hint="01, 02, 03… smaller comes first.">
            <Input
              id="sortOrder"
              name="sortOrder"
              type="number"
              className="h-9 rounded-lg"
              defaultValue={initial?.sortOrder ?? 0}
            />
          </Field>
        </FormGrid>
      </FormSection>

      <FormSection
        title="Summary"
        description="The structured summary shown on the brand page and cards."
      >
        <Field label="Summary" htmlFor="summary" hint="Two or three sentences describing what this brand does.">
          <Textarea
            id="summary"
            name="summary"
            className="min-h-24 rounded-lg"
            defaultValue={initial?.summary ?? ""}
          />
        </Field>
        <Field
          label="Highlights"
          htmlFor="highlights"
          hint="One highlight per line. Up to 8; the home page shows the first 3."
        >
          <Textarea
            id="highlights"
            name="highlights"
            className="min-h-28 rounded-lg font-mono text-sm"
            defaultValue={(initial?.highlights ?? []).join("\n")}
          />
        </Field>
      </FormSection>

      <FormSection
        title="Links & appearance"
        description="Where the brand lives and how it is accented."
      >
        <FormGrid>
          <Field
            label="Subdomain URL"
            htmlFor="subdomainUrl"
            hint="Full URL, e.g. https://professional.sigma-talenta.com"
          >
            <Input
              id="subdomainUrl"
              name="subdomainUrl"
              type="url"
              className="h-9 rounded-lg font-mono text-sm"
              defaultValue={initial?.subdomainUrl ?? ""}
            />
          </Field>
          <Field
            label="Product code"
            htmlFor="productCode"
            hint="Which product's services this brand lists (X-Product)."
          >
            <NativeSelect
              id="productCode"
              name="productCode"
              defaultValue={initial?.productCode ?? ""}
            >
              <option value="">— none —</option>
              {PRODUCT_CODES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </FormGrid>
        <FormGrid>
          <Field label="Accent" htmlFor="accent">
            <NativeSelect id="accent" name="accent" defaultValue={initial?.accent ?? "brass"}>
              {ACCENTS.map((accent) => (
                <option key={accent.value} value={accent.value}>
                  {accent.label}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field
            label="Image URL"
            htmlFor="image"
            hint="Optional. Upload in Media, then paste the URL here."
          >
            <Input
              id="image"
              name="image"
              className="h-9 rounded-lg"
              defaultValue={initial?.image ?? ""}
            />
          </Field>
        </FormGrid>
      </FormSection>

      {state.error && <FormError message={state.error} />}

      <FormActions cancelHref="/admin/chapters" pending={pending} submitLabel="Save brand" />
    </form>
  );
}
