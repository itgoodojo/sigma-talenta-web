"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import {
  createLeadType,
  updateLeadType,
  type LeadTypeFormState,
} from "@/actions/lead-types";
import { brandLabel } from "@/lib/product-brand";
import type { LeadFieldDef, LeadType, ProductRef } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FormError,
  NativeSelect,
} from "@/components/admin/form-controls";

const FIELD_TYPES: { value: LeadFieldDef["type"]; label: string }[] = [
  { value: "string", label: "Short text" },
  { value: "text", label: "Paragraph" },
  { value: "enum", label: "Dropdown (single)" },
  { value: "multi_enum", label: "Checkboxes (multi)" },
  { value: "boolean", label: "Checkbox" },
  { value: "number", label: "Number" },
];

type EditorField = {
  key: string;
  label: string;
  type: LeadFieldDef["type"];
  required: boolean;
  maxLength: string;
  minItems: string;
  options: string;
};

function toEditorFields(fields: LeadFieldDef[]): EditorField[] {
  return fields.map((field) => ({
    key: field.key,
    label: field.label,
    type: field.type,
    required: Boolean(field.required),
    maxLength: field.maxLength?.toString() ?? "",
    minItems: field.minItems?.toString() ?? "",
    options: (field.options ?? []).join(", "),
  }));
}

function blankField(): EditorField {
  return {
    key: "",
    label: "",
    type: "string",
    required: false,
    maxLength: "",
    minItems: "",
    options: "",
  };
}

function toSchemaFields(fields: EditorField[]): LeadFieldDef[] {
  return fields.map((field) => {
    const def: LeadFieldDef = {
      key: field.key.trim(),
      label: field.label.trim(),
      type: field.type,
      required: field.required,
    };
    if (field.type === "string" || field.type === "text") {
      const maxLength = Number.parseInt(field.maxLength, 10);
      if (Number.isFinite(maxLength) && maxLength > 0) def.maxLength = maxLength;
    }
    if (field.type === "multi_enum") {
      const minItems = Number.parseInt(field.minItems, 10);
      if (Number.isFinite(minItems) && minItems >= 0) def.minItems = minItems;
    }
    if (field.type === "enum" || field.type === "multi_enum") {
      def.options = field.options
        .split(",")
        .map((option) => option.trim())
        .filter(Boolean);
    }
    return def;
  });
}

export function LeadTypeForm({
  leadType,
  products,
  isSuperAdmin,
  readOnly = false,
}: {
  leadType?: LeadType;
  products: ProductRef[];
  isSuperAdmin: boolean;
  readOnly?: boolean;
}) {
  const action = leadType ? updateLeadType.bind(null, leadType.id) : createLeadType;
  const [state, formAction, pending] = useActionState<LeadTypeFormState, FormData>(
    action,
    {},
  );
  const [fields, setFields] = useState<EditorField[]>(() =>
    toEditorFields(leadType?.fieldSchema?.fields ?? []),
  );
  const [emailRequired, setEmailRequired] = useState(
    leadType?.fieldSchema?.core?.emailRequired ?? true,
  );

  const schemaFields = toSchemaFields(fields);
  const fieldSchemaJson = JSON.stringify({
    core: { emailRequired },
    fields: schemaFields,
  });
  const defaultProductId =
    products.find((product) => product.code === "MAIN")?.id ?? products[0]?.id ?? "";

  function updateField(index: number, patch: Partial<EditorField>) {
    setFields((current) =>
      current.map((field, i) => (i === index ? { ...field, ...patch } : field)),
    );
  }

  function moveField(index: number, direction: -1 | 1) {
    setFields((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <form action={formAction} className="min-w-0 space-y-5">
        <input type="hidden" name="fieldSchema" value={fieldSchemaJson} />

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="font-heading text-base font-semibold text-secondary">Basics</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Code"
              htmlFor="lead-type-code"
              hint={
                leadType
                  ? "UPPER_SNAKE_CASE; immutable after creation."
                  : "UPPER_SNAKE_CASE, unique (e.g. PROPOSAL_REQUEST)."
              }
            >
              <Input
                id="lead-type-code"
                name="code"
                defaultValue={leadType?.code ?? ""}
                readOnly={Boolean(leadType)}
                disabled={readOnly}
                required
                pattern="[A-Z][A-Z0-9_]*"
                maxLength={50}
                placeholder="PROPOSAL_REQUEST"
                className="h-9 rounded-lg font-mono"
              />
            </Field>
            <Field label="Name" htmlFor="lead-type-name">
              <Input
                id="lead-type-name"
                name="name"
                defaultValue={leadType?.name ?? ""}
                disabled={readOnly}
                required
                minLength={2}
                maxLength={150}
                placeholder="Proposal request"
                className="h-9 rounded-lg"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Description" htmlFor="lead-type-description">
                <Textarea
                  id="lead-type-description"
                  name="description"
                  defaultValue={leadType?.description ?? ""}
                  disabled={readOnly}
                  rows={2}
                  maxLength={2000}
                  className="min-h-16 rounded-lg"
                  placeholder="Shown in the admin list; may be used publicly."
                />
              </Field>
            </div>
            <Field label="Status" htmlFor="lead-type-status">
              <NativeSelect
                id="lead-type-status"
                name="status"
                defaultValue={leadType?.status ?? "ACTIVE"}
                disabled={readOnly}
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </NativeSelect>
            </Field>
            <Field label="Sort order" htmlFor="lead-type-sort">
              <Input
                id="lead-type-sort"
                name="sortOrder"
                type="number"
                defaultValue={leadType?.sortOrder ?? 10}
                disabled={readOnly}
                className="h-9 rounded-lg"
              />
            </Field>
            {isSuperAdmin && !leadType ? (
              <div className="sm:col-span-2">
                <Field label="Brand / scope" htmlFor="lead-type-product">
                  <NativeSelect
                    id="lead-type-product"
                    name="productId"
                    defaultValue={defaultProductId}
                    disabled={readOnly}
                  >
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>
            ) : null}
            {leadType ? (
              <p className="text-xs text-muted-foreground sm:col-span-2">
                Scope:{" "}
                <span className="font-medium text-foreground">
                  {leadType.product ? brandLabel(leadType.product) : "Global"}
                </span>
              </p>
            ) : null}
          </div>

          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={emailRequired}
              disabled={readOnly}
              onChange={(event) => setEmailRequired(event.target.checked)}
              className="size-4 rounded border-input accent-primary"
            />
            Email is required on the public form (core email field)
          </label>
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-base font-semibold text-secondary">
                Form fields
              </h2>
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                Core fields (name, WhatsApp, message, email) are always shown. Add the
                extra fields a visitor must answer.
              </p>
            </div>
            {!readOnly ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 rounded-full px-3"
                onClick={() => setFields((current) => [...current, blankField()])}
              >
                <Plus aria-hidden className="size-4" />
                Add field
              </Button>
            ) : null}
          </div>

          {fields.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              No extra fields. The public form will only show the core fields.
            </p>
          ) : (
            <div className="space-y-3">
              {fields.map((field, index) => {
                const isOptions =
                  field.type === "enum" || field.type === "multi_enum";
                const isTextLength =
                  field.type === "string" || field.type === "text";
                return (
                  <div
                    key={index}
                    className="rounded-xl border border-border/70 bg-muted/20 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Field {index + 1}
                      </span>
                      {!readOnly ? (
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={`Move field ${index + 1} up`}
                            disabled={index === 0}
                            onClick={() => moveField(index, -1)}
                            className="h-7 w-7 rounded-full p-0"
                          >
                            <ArrowUp aria-hidden className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={`Move field ${index + 1} down`}
                            disabled={index === fields.length - 1}
                            onClick={() => moveField(index, 1)}
                            className="h-7 w-7 rounded-full p-0"
                          >
                            <ArrowDown aria-hidden className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={`Remove field ${index + 1}`}
                            onClick={() =>
                              setFields((current) =>
                                current.filter((_, i) => i !== index),
                              )
                            }
                            className="h-7 w-7 rounded-full p-0 text-destructive hover:text-destructive"
                          >
                            <Trash2 aria-hidden className="size-3.5" />
                          </Button>
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <Field label="Key" htmlFor={`field-key-${index}`}>
                        <Input
                          id={`field-key-${index}`}
                          value={field.key}
                          disabled={readOnly}
                          onChange={(event) =>
                            updateField(index, { key: event.target.value })
                          }
                          placeholder="company"
                          className="h-9 rounded-lg font-mono"
                        />
                      </Field>
                      <Field label="Label" htmlFor={`field-label-${index}`}>
                        <Input
                          id={`field-label-${index}`}
                          value={field.label}
                          disabled={readOnly}
                          onChange={(event) =>
                            updateField(index, { label: event.target.value })
                          }
                          placeholder="Company name"
                          className="h-9 rounded-lg"
                        />
                      </Field>
                      <Field label="Type" htmlFor={`field-type-${index}`}>
                        <NativeSelect
                          id={`field-type-${index}`}
                          value={field.type}
                          disabled={readOnly}
                          onChange={(event) =>
                            updateField(index, {
                              type: event.target.value as LeadFieldDef["type"],
                            })
                          }
                        >
                          {FIELD_TYPES.map((type) => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </NativeSelect>
                      </Field>
                      <div className="flex items-end pb-2">
                        <label className="flex items-center gap-2.5 text-sm">
                          <input
                            type="checkbox"
                            checked={field.required}
                            disabled={readOnly}
                            onChange={(event) =>
                              updateField(index, { required: event.target.checked })
                            }
                            className="size-4 rounded border-input accent-primary"
                          />
                          Required
                        </label>
                      </div>
                      {isTextLength ? (
                        <Field
                          label="Max length"
                          htmlFor={`field-max-${index}`}
                          hint="Optional, default 255 (short text) / 5000 (paragraph)."
                        >
                          <Input
                            id={`field-max-${index}`}
                            type="number"
                            min={1}
                            value={field.maxLength}
                            disabled={readOnly}
                            onChange={(event) =>
                              updateField(index, { maxLength: event.target.value })
                            }
                            placeholder="200"
                            className="h-9 rounded-lg"
                          />
                        </Field>
                      ) : null}
                      {field.type === "multi_enum" ? (
                        <Field
                          label="Minimum selections"
                          htmlFor={`field-min-${index}`}
                          hint="Optional; defaults to 1 when required."
                        >
                          <Input
                            id={`field-min-${index}`}
                            type="number"
                            min={0}
                            value={field.minItems}
                            disabled={readOnly}
                            onChange={(event) =>
                              updateField(index, { minItems: event.target.value })
                            }
                            placeholder="1"
                            className="h-9 rounded-lg"
                          />
                        </Field>
                      ) : null}
                      {isOptions ? (
                        <div className="sm:col-span-2">
                          <Field
                            label="Options"
                            htmlFor={`field-options-${index}`}
                            hint="Comma separated; at least one option is required for dropdown/checkbox groups."
                          >
                            <Textarea
                              id={`field-options-${index}`}
                              value={field.options}
                              disabled={readOnly}
                              onChange={(event) =>
                                updateField(index, { options: event.target.value })
                              }
                              rows={2}
                              placeholder="Payroll, Tax, EOR"
                              className="min-h-16 rounded-lg"
                            />
                          </Field>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {state.error ? <FormError message={state.error} /> : null}

        <div className="flex flex-wrap items-center gap-3 border-t border-border/70 pt-5">
          {!readOnly ? (
            <Button
              type="submit"
              disabled={pending}
              className="h-10 rounded-full px-6 text-sm font-semibold"
            >
              {pending ? "Saving…" : leadType ? "Save changes" : "Create lead type"}
            </Button>
          ) : null}
          <Button asChild variant="outline" className="h-10 rounded-full px-5">
            <Link href="/admin/lead-types">Cancel</Link>
          </Button>
        </div>
      </form>

      <aside className="min-w-0">
        <div className="sticky top-20 space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div>
            <h2 className="font-heading text-base font-semibold text-secondary">
              Form preview
            </h2>
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
              How the public contact form fields will render. Disabled preview only.
            </p>
          </div>

          <div className="space-y-3 rounded-xl border border-border/70 bg-background/60 p-4">
            <PreviewInput label="Full name" required />
            <PreviewInput label="Email" required={emailRequired} />
            <PreviewInput label="WhatsApp number" required />
            {schemaFields.map((field, index) => {
              const id = `preview-${field.key || index}`;
              return (
                <div key={id} className="space-y-1.5">
                  <p className="text-sm font-medium text-foreground/85">
                    {field.label || "Untitled field"}
                    {field.required ? <span className="text-brand-deep"> *</span> : null}
                  </p>
                  {field.type === "text" ? (
                    <textarea
                      aria-label={field.label || "Paragraph field preview"}
                      disabled
                      rows={3}
                      className="w-full rounded-lg border border-input bg-muted/50 px-3 py-2 text-sm"
                    />
                  ) : field.type === "enum" ? (
                    <select
                      aria-label={field.label || "Dropdown field preview"}
                      disabled
                      className="h-9 w-full rounded-lg border border-input bg-muted/50 px-3 text-sm"
                    >
                      <option>Select an option</option>
                      {(field.options ?? []).map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  ) : field.type === "multi_enum" ? (
                    <div className="space-y-1.5">
                      {(field.options ?? []).map((option) => (
                        <label
                          key={option}
                          className="flex items-center gap-2 text-sm text-foreground/80"
                        >
                          <input
                            type="checkbox"
                            disabled
                            className="size-4 rounded border-input"
                          />
                          {option}
                        </label>
                      ))}
                      {field.minItems ? (
                        <p className="text-xs text-muted-foreground">
                          Select at least {field.minItems}.
                        </p>
                      ) : null}
                    </div>
                  ) : field.type === "boolean" ? (
                    <label className="flex items-center gap-2 text-sm text-foreground/80">
                      <input
                        type="checkbox"
                        disabled
                        className="size-4 rounded border-input"
                      />
                      {field.label || "Checkbox"}
                    </label>
                  ) : field.type === "number" ? (
                    <input
                      type="number"
                      aria-label={field.label || "Number field preview"}
                      disabled
                      className="h-9 w-full rounded-lg border border-input bg-muted/50 px-3 text-sm"
                    />
                  ) : (
                    <input
                      type="text"
                      aria-label={field.label || "Text field preview"}
                      disabled
                      className="h-9 w-full rounded-lg border border-input bg-muted/50 px-3 text-sm"
                    />
                  )}
                </div>
              );
            })}
            <PreviewInput label="Message" required textarea />
            <label className="flex items-start gap-2.5 text-sm text-foreground/80">
              <input type="checkbox" disabled className="mt-0.5 size-4 rounded border-input" />
              I agree to be contacted … <span className="underline">Privacy Policy</span>
            </label>
          </div>
          <p className="text-xs leading-5 text-muted-foreground">
            Visitors must tick the consent checkbox; the backend also requires
            `consent: true`. Fields marked * are validated on submit (required, max length,
            enum options).
          </p>
        </div>
      </aside>
    </div>
  );
}

function PreviewInput({
  label,
  required,
  textarea,
}: {
  label: string;
  required?: boolean;
  textarea?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium text-foreground/85">
        {label}
        {required ? <span className="text-brand-deep"> *</span> : null}
      </p>
      {textarea ? (
        <textarea
          aria-label={`${label} preview`}
          disabled
          rows={3}
          className="w-full rounded-lg border border-input bg-muted/50 px-3 py-2 text-sm"
        />
      ) : (
        <input
          type="text"
          aria-label={`${label} preview`}
          disabled
          className="h-9 w-full rounded-lg border border-input bg-muted/50 px-3 text-sm"
        />
      )}
    </div>
  );
}
