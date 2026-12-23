import type { Metadata } from "next";
import { SITE_URL } from "@/lib/env";
import {
  DEFAULT_LOCALE,
  LOCALES,
  localePath,
  type Locale,
} from "@/i18n/config";
import type { Dictionary } from "@/i18n";

export const SITE_NAME = "Sigma Talenta Group";
export const TITLE_TEMPLATE = `%s | ${SITE_NAME}`;
export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return new URL(normalized, SITE_URL).toString();
}

function languageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[locale] = localePath(locale, path);
  }
  languages["x-default"] = localePath(DEFAULT_LOCALE, path);
  return languages;
}

function openGraphLocale(locale: Locale): string {
  return locale === "id" ? "id_ID" : "en_US";
}

/** Dynamic OG image URL (rendered by `app/og/route.tsx`). */
export function ogImageUrl(
  locale: Locale,
  title: string,
  subtitle = "",
): string {
  const params = new URLSearchParams({ title, locale });
  if (subtitle) params.set("subtitle", subtitle);
  return `/og?${params.toString()}`;
}

function ogImage(url: string, alt: string) {
  return { url, ...OG_IMAGE_SIZE, alt };
}

export function buildRootMetadata(
  locale: Locale,
  dict: Dictionary,
): Metadata {
  const image = ogImage(
    ogImageUrl(locale, dict.meta.title, dict.meta.description),
    dict.meta.title,
  );

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: dict.meta.title,
      template: TITLE_TEMPLATE,
    },
    description: dict.meta.description,
    applicationName: SITE_NAME,
    alternates: {
      canonical: localePath(locale, "/"),
      languages: languageAlternates("/"),
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: openGraphLocale(locale),
      title: dict.meta.title,
      description: dict.meta.description,
      url: localePath(locale, "/"),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [image.url],
    },
  };
}

interface LocalizedMetadataInput {
  locale: Locale;
  /** App path without locale prefix, e.g. "/professional". */
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
  /** When true the title is rendered without the root template suffix. */
  absoluteTitle?: boolean;
  /** Explicit image URL; pass null to omit the default OG image. */
  image?: string | null;
}

export function buildLocalizedMetadata({
  locale,
  path,
  title,
  description,
  type = "website",
  absoluteTitle = false,
  image,
}: LocalizedMetadataInput): Metadata {
  const canonical = localePath(locale, path);
  const imageUrl = image === undefined ? ogImageUrl(locale, title, description) : image;
  const images = imageUrl ? [ogImage(imageUrl, title)] : undefined;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical,
      languages: languageAlternates(path),
    },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: openGraphLocale(locale),
      title,
      description,
      url: canonical,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(images ? { images: images.map((img) => img.url) } : {}),
    },
  };
}
