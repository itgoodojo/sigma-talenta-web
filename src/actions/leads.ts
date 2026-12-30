"use server";

import { z } from "zod";
import { ApiRequestError, postPublic } from "@/lib/api";

const whatsapp = z
  .string()
  .trim()
  .min(8)
  .max(32)
  .regex(/^[+0-9][0-9\s-]{7,31}$/);

const utmSchema = z
  .object({
    source: z.string().max(200).optional(),
    medium: z.string().max(200).optional(),
    campaign: z.string().max(200).optional(),
    content: z.string().max(200).optional(),
    term: z.string().max(200).optional(),
  })
  .strict();

const contactSchema = z.object({
  leadTypeCode: z
    .string()
    .trim()
    .regex(/^[A-Z][A-Z0-9_]*$/, "Invalid lead type")
    .max(50),
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email("Invalid email").max(255).nullable(),
  whatsapp,
  message: z.string().trim().min(10).max(5000),
  details: z.record(z.string(), z.unknown()),
  sourceUrl: z.string().trim().url().max(500).optional(),
  consent: z.literal(true),
  website: z.string().max(500),
  utm: utmSchema.optional(),
});

export type ContactFormState = {
  ok?: boolean;
  code?: "validation" | "rate" | "generic";
};

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function parseDetails(raw: string): Record<string, unknown> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // fall through — backend validation rejects malformed details
  }
  return {};
}

export async function submitContact(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const rawEmail = field(formData, "email").trim();
  const utmValues: Record<string, string> = {};
  for (const key of ["source", "medium", "campaign", "content", "term"] as const) {
    const value = field(formData, `utm_${key}`).trim();
    if (value) utmValues[key] = value;
  }

  const parsed = contactSchema.safeParse({
    leadTypeCode: field(formData, "leadTypeCode") || "GENERAL_CONTACT",
    name: field(formData, "name"),
    email: rawEmail || null,
    whatsapp: field(formData, "whatsapp"),
    message: field(formData, "message"),
    details: parseDetails(field(formData, "details")),
    sourceUrl: field(formData, "sourceUrl") || undefined,
    consent: field(formData, "consent") === "on",
    website: field(formData, "website"),
    utm: Object.keys(utmValues).length > 0 ? utmValues : undefined,
  });

  if (!parsed.success) return { ok: false, code: "validation" };

  try {
    await postPublic("/leads", {
      leadTypeCode: parsed.data.leadTypeCode,
      name: parsed.data.name,
      email: parsed.data.email,
      whatsapp: parsed.data.whatsapp,
      message: parsed.data.message,
      details: parsed.data.details,
      sourceUrl: parsed.data.sourceUrl,
      consent: parsed.data.consent,
      utm: parsed.data.utm,
      website: parsed.data.website || undefined,
    });
  } catch (err) {
    if (err instanceof ApiRequestError) {
      if (err.code === "RATE_LIMITED") return { ok: false, code: "rate" };
      if (err.status === 400) return { ok: false, code: "validation" };
    }
    console.error("Contact submit failed:", err);
    return { ok: false, code: "generic" };
  }

  return { ok: true };
}
