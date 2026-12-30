"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { apiFetch, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optInt, optStr, str } from "@/lib/form";
import type { LeadFieldDef, LeadType } from "@/lib/types";

export type LeadTypeFormState = { error?: string };
export type DeleteLeadTypeState = { ok?: boolean; error?: string };

const fieldDefSchema = z.object({
  key: z
    .string()
    .trim()
    .regex(/^[a-zA-Z][a-zA-Z0-9]*$/, "Field key must be camelCase"),
  label: z.string().trim().min(1, "Field label is required").max(150),
  type: z.enum(["string", "text", "enum", "multi_enum", "boolean", "number"]),
  required: z.boolean(),
  maxLength: z.number().int().positive().optional(),
  minItems: z.number().int().nonnegative().optional(),
  options: z.array(z.string().trim().min(1)).optional(),
});

const fieldSchemaSchema = z
  .object({
    core: z.object({ emailRequired: z.boolean() }).optional(),
    fields: z.array(fieldDefSchema).max(50),
  })
  .superRefine((schema, ctx) => {
    const seen = new Set<string>();
    schema.fields.forEach((field, index) => {
      if (seen.has(field.key)) {
        ctx.addIssue({
          code: "custom",
          path: ["fields", index, "key"],
          message: `Duplicate field key "${field.key}"`,
        });
      }
      seen.add(field.key);
      if (field.type === "enum" || field.type === "multi_enum") {
        const options = (field.options ?? []).map((option) => option.trim()).filter(Boolean);
        if (options.length === 0) {
          ctx.addIssue({
            code: "custom",
            path: ["fields", index, "options"],
            message: `${field.label} needs at least one option`,
          });
        }
        if (new Set(options).size !== options.length) {
          ctx.addIssue({
            code: "custom",
            path: ["fields", index, "options"],
            message: `${field.label} has duplicate options`,
          });
        }
        if (
          field.type === "multi_enum" &&
          field.minItems !== undefined &&
          field.minItems > options.length
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["fields", index, "minItems"],
            message: `${field.label} minItems cannot exceed the number of options`,
          });
        }
      }
    });
  });

const leadTypeBaseSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(150),
  description: z.string().trim().max(2000).nullable(),
  fieldSchema: fieldSchemaSchema,
  sortOrder: z.number().int(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

const leadTypeCreateSchema = leadTypeBaseSchema.extend({
  code: z
    .string()
    .trim()
    .regex(/^[A-Z][A-Z0-9_]*$/, "Code must be UPPER_SNAKE_CASE")
    .max(50),
  productId: z.string().uuid().optional(),
});

function leadTypeErrorMessage(e: unknown): string {
  if (e instanceof ApiRequestError && e.code === "CONFLICT") return e.message;
  return actionMessage(e);
}

function parseFieldSchema(formData: FormData): unknown {
  try {
    return JSON.parse(str(formData, "fieldSchema"));
  } catch {
    return null;
  }
}

function normalizeFields(fields: LeadFieldDef[]): LeadFieldDef[] {
  return fields.map((field) => {
    const next: LeadFieldDef = {
      key: field.key,
      label: field.label,
      type: field.type,
      required: Boolean(field.required),
    };
    if (field.maxLength !== undefined && Number.isFinite(field.maxLength)) {
      next.maxLength = field.maxLength;
    }
    if (field.minItems !== undefined && Number.isFinite(field.minItems)) {
      next.minItems = field.minItems;
    }
    if (field.options?.length) {
      next.options = field.options.map((option) => option.trim()).filter(Boolean);
    }
    return next;
  });
}

function baseInput(formData: FormData) {
  const rawSchema = parseFieldSchema(formData) as
    | { core?: { emailRequired?: boolean }; fields?: LeadFieldDef[] }
    | null;
  return {
    name: str(formData, "name"),
    description: str(formData, "description") || null,
    fieldSchema:
      rawSchema && Array.isArray(rawSchema.fields)
        ? {
            core: { emailRequired: Boolean(rawSchema.core?.emailRequired) },
            fields: normalizeFields(rawSchema.fields),
          }
        : rawSchema,
    sortOrder: optInt(formData, "sortOrder") ?? 0,
    status: str(formData, "status") || "ACTIVE",
  };
}

function revalidateLeadTypes() {
  revalidatePath("/admin/lead-types");
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
  revalidateTag("lead-types", { expire: 0 });
  for (const locale of ["en", "id"]) {
    revalidatePath(`/${locale}/contact`);
  }
}

export async function createLeadType(
  _prev: LeadTypeFormState,
  formData: FormData,
): Promise<LeadTypeFormState> {
  const productId = optStr(formData, "productId") ?? undefined;
  const parsed = leadTypeCreateSchema.safeParse({
    ...baseInput(formData),
    code: str(formData, "code"),
    productId,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid lead type." };
  }
  try {
    await apiFetch<LeadType>("/admin/lead-types", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: leadTypeErrorMessage(e) };
  }
  revalidateLeadTypes();
  redirect("/admin/lead-types?saved=1");
}

export async function updateLeadType(
  id: string,
  _prev: LeadTypeFormState,
  formData: FormData,
): Promise<LeadTypeFormState> {
  const parsed = leadTypeBaseSchema.safeParse(baseInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid lead type." };
  }
  try {
    await apiFetch<LeadType>(`/admin/lead-types/${id}`, {
      method: "PUT",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: leadTypeErrorMessage(e) };
  }
  revalidateLeadTypes();
  redirect("/admin/lead-types?saved=1");
}

export async function deleteLeadType(id: string): Promise<DeleteLeadTypeState> {
  try {
    await apiFetch(`/admin/lead-types/${id}`, { method: "DELETE" });
  } catch (e) {
    return { error: leadTypeErrorMessage(e) };
  }
  revalidateLeadTypes();
  return { ok: true };
}
