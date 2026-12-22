import type { Metadata } from "next";
import { SITE_URL } from "@/lib/env";
import {
  DEFAULT_LOCALE,
  LOCALES,
  localePath,
  type Locale,
} from "@/i18n/config";
import type { Dictionary } from "@/i18n";

export const SITE_NAME = "Sigma Talenta";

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

export function buildRootMetadata(
  locale: Locale,
  dict: Dictionary,
): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: dict.meta.title,
      template: `%s | ${dict.meta.title}`,
    },
    description: dict.meta.description,
    applicationName: SITE_NAME,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: openGraphLocale(locale),
      title: dict.meta.title,
      description: dict.meta.description,
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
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
  const images = image ? [image] : undefined;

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
      ...(images ? { images } : {}),
    },
  };
}
