import { getPublic } from "@/lib/api";
import type { SiteSettings, SocialLink } from "@/lib/types";

const MAIN_ADDRESS =
  "Jl. Bintaro Raya No. 8, Kebayoran Lama, Jakarta Selatan 12240, Indonesia";

export const SITE_SETTINGS_FALLBACK = {
  contactEmail: "solutions@sigma-talenta.com",
  contactPhone: "0817-7080-9009",
  contactAddressEn: MAIN_ADDRESS,
  contactAddressId: MAIN_ADDRESS,
  socialLinks: [] as SocialLink[],
};

export interface ResolvedSiteSettings {
  contactEmail: string;
  contactPhone: string;
  contactPhoneTel: string;
  contactAddressEn: string;
  contactAddressId: string;
  socialLinks: SocialLink[];
}

export function phoneToTel(phone: string): string {
  const digits = phone.trim().replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("0")) return `+62${digits.slice(1)}`;
  return digits;
}

function pickText(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return trimmed === "" ? fallback : trimmed;
}

function pickLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];
  const links: SocialLink[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const { label, url } = item as { label?: unknown; url?: unknown };
    if (typeof label !== "string" || typeof url !== "string") continue;
    const trimmedLabel = label.trim();
    const trimmedUrl = url.trim();
    if (!trimmedLabel || !/^https?:\/\//i.test(trimmedUrl)) continue;
    links.push({ label: trimmedLabel, url: trimmedUrl });
    if (links.length === 10) break;
  }
  return links;
}

/** Merge CMS values with legacy fallbacks field-by-field (empty/null → fallback). */
export function resolveSiteSettings(raw?: Partial<SiteSettings> | null): ResolvedSiteSettings {
  const contactEmail = pickText(raw?.contactEmail, SITE_SETTINGS_FALLBACK.contactEmail);
  const contactPhone = pickText(raw?.contactPhone, SITE_SETTINGS_FALLBACK.contactPhone);
  return {
    contactEmail,
    contactPhone,
    contactPhoneTel: phoneToTel(contactPhone),
    contactAddressEn: pickText(
      raw?.contactAddressEn,
      SITE_SETTINGS_FALLBACK.contactAddressEn,
    ),
    contactAddressId: pickText(
      raw?.contactAddressId,
      SITE_SETTINGS_FALLBACK.contactAddressId,
    ),
    socialLinks: pickLinks(raw?.socialLinks),
  };
}

export function siteAddress(settings: ResolvedSiteSettings, locale: string): string {
  return locale === "id" ? settings.contactAddressId : settings.contactAddressEn;
}

/**
 * Public Site Settings (server components). Falls back to legacy constants if
 * the API is unreachable or returns empty fields. Tagged so admin saves
 * invalidate every public page immediately.
 */
export async function getSiteSettings(): Promise<ResolvedSiteSettings> {
  try {
    const raw = await getPublic<Partial<SiteSettings>>("/site-settings", {
      tags: ["site-settings"],
    });
    return resolveSiteSettings(raw);
  } catch (err) {
    console.error("Failed to load site settings, using static fallback:", err);
    return resolveSiteSettings(null);
  }
}
