import type { MetadataRoute } from "next";
import { LOCALES, localePath } from "@/i18n/config";
import { CHAPTER_SLUGS } from "@/lib/chapters";
import { absoluteUrl } from "@/lib/seo";

interface RouteEntry {
  path: string;
  priority: number;
  changeFrequency: "weekly" | "monthly" | "yearly";
}

const ROUTES: RouteEntry[] = [
  { path: "/", priority: 1, changeFrequency: "monthly" },
  ...CHAPTER_SLUGS.map((slug) => ({
    path: `/${slug}`,
    priority: 0.9,
    changeFrequency: "monthly" as const,
  })),
  { path: "/about", priority: 0.7, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.8, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ROUTES.flatMap((route) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(localePath(locale, route.path)),
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates: {
        languages: {
          en: absoluteUrl(localePath("en", route.path)),
          id: absoluteUrl(localePath("id", route.path)),
          "x-default": absoluteUrl(localePath("en", route.path)),
        },
      },
    })),
  );
}
