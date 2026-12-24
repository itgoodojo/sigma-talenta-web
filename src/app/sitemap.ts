import type { MetadataRoute } from "next";
import { LOCALES, localePath } from "@/i18n/config";
import { getPublicList } from "@/lib/api";
import { CHAPTER_SLUGS } from "@/lib/chapters";
import { absoluteUrl } from "@/lib/seo";
import type { Article } from "@/lib/types";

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
  { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.8, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" },
];

function alternatesFor(path: string) {
  return {
    languages: {
      en: absoluteUrl(localePath("en", path)),
      id: absoluteUrl(localePath("id", path)),
      "x-default": absoluteUrl(localePath("en", path)),
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const base = ROUTES.flatMap((route) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(localePath(locale, route.path)),
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates: alternatesFor(route.path),
    })),
  );

  let articles: Article[] = [];
  try {
    const { items } = await getPublicList<Article>("/articles?limit=100", {
      tags: ["articles"],
    });
    articles = items;
  } catch (err) {
    console.error("Sitemap: could not load articles:", err);
  }

  const articleEntries = articles.flatMap((article) =>
    LOCALES.map((locale) => {
      const path = `/blog/${article.slug}`;
      return {
        url: absoluteUrl(localePath(locale, path)),
        lastModified: new Date(article.updatedAt || article.publishedAt || Date.now()),
        changeFrequency: "monthly" as const,
        priority: 0.6,
        alternates: alternatesFor(path),
      };
    }),
  );

  return [...base, ...articleEntries];
}
