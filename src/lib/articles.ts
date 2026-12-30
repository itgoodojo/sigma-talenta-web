import { ApiRequestError, getPublic, getPublicList } from "@/lib/api";
import { API_URL, PRODUCT_CODE } from "@/lib/env";
import { localePath, type Locale } from "@/i18n/config";
import { CHAPTER_NAMES, chapterSlugForProductCode, type ChapterSlug } from "@/lib/chapters";
import type { Article } from "@/lib/types";

export { articleBodyHtml } from "@/lib/article-html";

/** Public blog list (MAIN aggregates PUBLISHED articles from every brand). */
export async function loadBlogArticles(
  limit = 50,
): Promise<{ items: Article[]; failed: boolean }> {
  try {
    const { items } = await getPublicList<Article>(`/articles?limit=${limit}`, {
      tags: ["articles"],
    });
    return { items, failed: false };
  } catch (err) {
    console.error("Failed to load blog articles:", err);
    return { items: [], failed: true };
  }
}

/**
 * Public article detail. `brand` (product code) disambiguates slugs that repeat
 * across brands; returns null when the article does not exist (404).
 */
export async function loadBlogArticle(
  slug: string,
  brand?: string | null,
): Promise<Article | null> {
  const query = brand ? `?brand=${encodeURIComponent(brand)}` : "";
  try {
    return await getPublic<Article>(`/articles/${encodeURIComponent(slug)}${query}`);
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 404) return null;
    console.error(`Failed to load article "${slug}":`, err);
    return null;
  }
}

export interface LocalizedArticle {
  title: string;
  excerpt: string | null;
  content: string | null;
}

/**
 * Scheduled = PUBLISHED with a future published_at. Such articles stay in the
 * admin (with a Scheduled badge) but are hidden from public list/detail until due.
 */
export function isScheduledArticle(
  article: Pick<Article, "status" | "publishedAt">,
): boolean {
  if (article.status !== "PUBLISHED" || !article.publishedAt) return false;
  const time = new Date(article.publishedAt).getTime();
  return !Number.isNaN(time) && time > Date.now();
}

/**
 * Preview fetch: bypasses the ISR cache and works for drafts/archived/scheduled
 * articles through their opaque preview token.
 */
export async function loadPreviewArticle(token: string): Promise<Article | null> {
  try {
    const res = await fetch(
      `${API_URL}/api/public/articles/preview/${encodeURIComponent(token)}`,
      { headers: { "X-Product": PRODUCT_CODE }, cache: "no-store" },
    );
    if (res.status === 404) return null;
    if (!res.ok) {
      console.error(`Failed to load preview "${token}": API ${res.status}`);
      return null;
    }
    const body = (await res.json()) as { data?: Article };
    return body.data ?? null;
  } catch (err) {
    console.error(`Failed to load preview "${token}":`, err);
    return null;
  }
}

export interface LocalizedArticleSeo {
  metaTitle: string;
  metaDescription: string;
  ogImage: string | null;
}

/**
 * SEO metadata for a locale: ID SEO → EN SEO → localized title/excerpt.
 * OG image prefers the explicit ogImage field, then the cover image.
 */
export function localizeArticleSeo(
  article: Pick<
    Article,
    | "title"
    | "titleId"
    | "excerpt"
    | "excerptId"
    | "content"
    | "contentId"
    | "seoTitle"
    | "seoTitleId"
    | "seoDescription"
    | "seoDescriptionId"
    | "ogImage"
    | "coverImage"
  >,
  locale: Locale,
): LocalizedArticleSeo {
  const copy = localizeArticle(article, locale);
  const seoTitleEn = article.seoTitle?.trim() || null;
  const seoTitleId = article.seoTitleId?.trim() || null;
  const seoDescriptionEn = article.seoDescription?.trim() || null;
  const seoDescriptionId = article.seoDescriptionId?.trim() || null;
  const metaTitle =
    (locale === "id" ? (seoTitleId ?? seoTitleEn) : seoTitleEn) || copy.title;
  const metaDescription =
    (locale === "id"
      ? (seoDescriptionId ?? seoDescriptionEn)
      : seoDescriptionEn) ||
    copy.excerpt ||
    copy.title;
  return {
    metaTitle,
    metaDescription,
    ogImage: article.ogImage?.trim() || article.coverImage || null,
  };
}

/**
 * Pick the display copy for a locale. Indonesian fields fall back to English
 * per field when empty, so switching /id ↔ /en never leaves an empty article.
 */
export function localizeArticle(
  article: Pick<
    Article,
    "title" | "titleId" | "excerpt" | "excerptId" | "content" | "contentId"
  >,
  locale: Locale,
): LocalizedArticle {
  if (locale !== "id") {
    return { title: article.title, excerpt: article.excerpt, content: article.content };
  }
  const titleId = article.titleId?.trim() || null;
  const excerptId = article.excerptId?.trim() || null;
  const contentId = article.contentId?.trim() || null;
  return {
    title: titleId ?? article.title,
    excerpt: excerptId ?? article.excerpt,
    content: contentId ?? article.content,
  };
}

export interface ArticleBrand {
  slug: ChapterSlug | null;
  code: string;
  name: string;
}

export function articleBrand(article: Pick<Article, "product">): ArticleBrand {
  const code = article.product?.code ?? "MAIN";
  const slug = chapterSlugForProductCode(code);
  return {
    slug,
    code,
    name: slug ? CHAPTER_NAMES[slug] : "Sigma Talenta Group",
  };
}

/** Article detail link; brand-owned articles carry `?brand=CODE`. */
export function articleHref(
  locale: Locale,
  article: Pick<Article, "slug" | "product">,
): string {
  const code = article.product?.code;
  const query = code && code !== "MAIN" ? `?brand=${encodeURIComponent(code)}` : "";
  return localePath(locale, `/blog/${article.slug}${query}`);
}

export function formatArticleDate(
  value: string | null | undefined,
  locale: Locale,
): string {
  if (!value) return "";
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}
