import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { CHAPTER_SLUGS, CHAPTER_NAMES, chapterSubdomain } from "@/lib/chapters";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";

const CONTACT_EMAIL = "solutions@sigma-talenta.com";
const CONTACT_PHONE = "+6281770809009";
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
    url: absoluteUrl(localePath(locale, "/")),
    description: dict.meta.description,
    email: CONTACT_EMAIL,
    telephone: CONTACT_PHONE,
    address: { "@type": "PostalAddress", ...ADDRESS },
    subOrganization: CHAPTER_SLUGS.map((slug) => ({
      "@type": "Organization",
      name: CHAPTER_NAMES[slug],
      url: chapterSubdomain(slug),
    })),
  };
}
