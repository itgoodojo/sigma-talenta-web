"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { str } from "@/lib/form";
import type { SiteSettings } from "@/lib/types";

export type SiteSettingsFormState = { error?: string };

const socialLinkSchema = z.object({
  label: z.string().trim().min(1, "Social link label is required").max(60),
  url: z
    .string()
    .trim()
    .max(500)
    .url("Invalid social URL")
    .refine((value) => /^https?:\/\//i.test(value), {
      message: "Social URL must start with http:// or https://",
    }),
});

const inputSchema = z.object({
  contactEmail: z.string().trim().email("Invalid email").max(255).nullable(),
  contactPhone: z.string().trim().min(8, "Phone is too short").max(50).nullable(),
  contactAddressEn: z.string().trim().max(1000, "Address is too long").nullable(),
  contactAddressId: z.string().trim().max(1000, "Address is too long").nullable(),
  socialLinks: z.array(socialLinkSchema).max(10, "Maximum 10 social links"),
});

function parseSocialLinks(formData: FormData): { label: string; url: string }[] | null {
  const raw = str(formData, "socialLinks");
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.map((item) => {
      const entry = (item ?? {}) as { label?: unknown; url?: unknown };
      return {
        label: typeof entry.label === "string" ? entry.label.trim() : "",
        url: typeof entry.url === "string" ? entry.url.trim() : "",
      };
    });
  } catch {
    return null;
  }
}

function revalidateSiteSettings() {
  revalidatePath("/admin/settings");
  revalidatePath("/admin");
  revalidateTag("site-settings", { expire: 0 });
  for (const locale of ["en", "id"]) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/contact`);
    revalidatePath(`/${locale}/about`);
    revalidatePath(`/${locale}/professional`);
    revalidatePath(`/${locale}/manpower`);
    revalidatePath(`/${locale}/hospitality`);
  }
}

export async function updateSiteSettings(
  _prev: SiteSettingsFormState,
  formData: FormData,
): Promise<SiteSettingsFormState> {
  const socialLinks = parseSocialLinks(formData);
  if (socialLinks === null) return { error: "Social links are invalid." };

  const parsed = inputSchema.safeParse({
    contactEmail: str(formData, "contactEmail") || null,
    contactPhone: str(formData, "contactPhone") || null,
    contactAddressEn: str(formData, "contactAddressEn") || null,
    contactAddressId: str(formData, "contactAddressId") || null,
    socialLinks,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  try {
    await apiFetch<SiteSettings>("/admin/site-settings", {
      method: "PUT",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }

  revalidateSiteSettings();
  redirect("/admin/settings?saved=1");
}
