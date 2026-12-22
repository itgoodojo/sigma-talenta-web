"use server";

import { z } from "zod";
import { ApiRequestError, postPublic } from "@/lib/api";

const whatsapp = z
  .string()
  .trim()
  .min(8)
  .max(32)
  .regex(/^[+0-9][0-9\s-]{7,31}$/);

const contactSchema = z.object({
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(255),
  whatsapp,
  company: z.string().trim().max(200),
  interest: z.enum(["GENERAL", "PROFESSIONAL", "MANPOWER", "HOSPITALITY"]),
  message: z.string().trim().min(10).max(5000),
  sourceUrl: z.string().trim().url().max(500).optional(),
  website: z.string().max(500),
});

export type ContactFormState = {
  ok?: boolean;
  code?: "validation" | "rate" | "generic";
};

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function submitContact(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const parsed = contactSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    whatsapp: field(formData, "whatsapp"),
    company: field(formData, "company"),
    interest: field(formData, "interest") || "GENERAL",
    message: field(formData, "message"),
    sourceUrl: field(formData, "sourceUrl") || undefined,
    website: field(formData, "website"),
  });

  if (!parsed.success) return { ok: false, code: "validation" };

  try {
    await postPublic("/leads", {
      leadTypeCode: "GENERAL_CONTACT",
      name: parsed.data.name,
      email: parsed.data.email,
      whatsapp: parsed.data.whatsapp,
      message: parsed.data.message,
      sourceUrl: parsed.data.sourceUrl,
      details: {
        company: parsed.data.company || null,
        interest: parsed.data.interest,
      },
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
