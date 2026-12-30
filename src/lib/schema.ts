import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { CHAPTER_SLUGS, CHAPTER_NAMES, chapterSubdomain } from "@/lib/chapters";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";
import { BRAND_SLOGAN } from "@/lib/brand";
import { resolveSiteSettings, siteAddress } from "@/lib/site-settings";
import type { SiteSettings } from "@/lib/types";

export const ORGANIZATION_ID = absoluteUrl("/#organization");

export function organizationSchema(
  locale: Locale,
  dict: Dictionary,
  rawSettings?: Partial<SiteSettings> | null,
) {
  const settings = resolveSiteSettings(rawSettings);
  const address = siteAddress(settings, locale);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    slogan: BRAND_SLOGAN,
    url: absoluteUrl(localePath(locale, "/")),
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/brand/logo-512.png"),
      width: 512,
      height: 512,
    },
    description: dict.meta.description,
    email: settings.contactEmail,
    telephone: settings.contactPhoneTel,
    address: {
      "@type": "PostalAddress",
      streetAddress: address,
      addressCountry: "ID",
    },
    ...(settings.socialLinks.length > 0
      ? { sameAs: settings.socialLinks.map((link) => link.url) }
      : {}),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: settings.contactEmail,
        telephone: settings.contactPhoneTel,
        areaServed: "ID",
        availableLanguage: ["en", "id"],
      },
    ],
    subOrganization: CHAPTER_SLUGS.map((slug) => ({
      "@type": "Organization",
      name: CHAPTER_NAMES[slug],
      url: chapterSubdomain(slug),
    })),
  };
}

export function websiteSchema(locale: Locale, dict: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl(`${localePath(locale, "/")}#website`),
    url: absoluteUrl(localePath(locale, "/")),
    name: SITE_NAME,
    description: dict.meta.description,
    inLanguage: locale === "id" ? "id-ID" : "en",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export interface Crumb {
  name: string;
  /** App path without locale prefix, e.g. "/professional". */
  path: string;
}

export function breadcrumbSchema(locale: Locale, items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(localePath(locale, item.path)),
    })),
  };
}
