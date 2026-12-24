import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { CHAPTER_SLUGS, CHAPTER_NAMES, chapterSubdomain } from "@/lib/chapters";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";
import { BRAND_SLOGAN } from "@/lib/brand";

const CONTACT_EMAIL = "solutions@sigma-talenta.com";
const CONTACT_PHONE = "+628****9009";
const ADDRESS = {
  streetAddress: "Jl. Bintaro Raya No. 8, Kebayoran Lama",
  addressLocality: "Jakarta Selatan",
  postalCode: "12240",
  addressCountry: "ID",
};

export const ORGANIZATION_ID = absoluteUrl("/#organization");

export function organizationSchema(locale: Locale, dict: Dictionary) {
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
    email: CONTACT_EMAIL,
    telephone: CONTACT_PHONE,
    address: { "@type": "PostalAddress", ...ADDRESS },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: CONTACT_EMAIL,
        telephone: CONTACT_PHONE,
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
