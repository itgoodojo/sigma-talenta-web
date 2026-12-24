import { ApiRequestError, getPublic, getPublicList } from "@/lib/api";
import { localePath, type Locale } from "@/i18n/config";
import { CHAPTER_NAMES, chapterSlugForProductCode, type ChapterSlug } from "@/lib/chapters";
import type { Article } from "@/lib/types";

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
