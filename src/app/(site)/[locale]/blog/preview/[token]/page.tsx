import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { EyeOff } from "lucide-react";
import { Container } from "@/components/layout/container";
import { getDictionary } from "@/i18n";
import { isLocale, type Locale } from "@/i18n/config";
import {
  articleBrand,
  formatArticleDate,
  loadPreviewArticle,
  localizeArticle,
} from "@/lib/articles";
import { articleBodyHtml } from "@/lib/article-html";
import { CHAPTER_NAMES, type ChapterSlug } from "@/lib/chapters";
import { mediaUrl } from "@/lib/media";
import { BRAND_DOTS } from "@/lib/product-brand";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}): Promise<Metadata> {
  const { locale, token } = await params;
  const article = await loadPreviewArticle(token);
  if (!article) {
    return { title: "Preview not found", robots: { index: false, follow: false } };
  }
  const copy = localizeArticle(article, isLocale(locale) ? locale : "en");
  return {
    title: `Preview: ${copy.title}`,
    description: copy.excerpt ?? undefined,
    robots: { index: false, follow: false },
  };
}

function brandNameFor(slug: ChapterSlug | null, fallback: string): string {
  return slug ? CHAPTER_NAMES[slug] : fallback;
}

export default async function BlogPreviewPage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale: localeParam, token } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);

  const article = await loadPreviewArticle(token);
  if (!article) notFound();

  const copy = localizeArticle(article, locale);
  const bodyHtml = articleBodyHtml(copy.content);
  const brand = articleBrand(article);
  const brandName = brandNameFor(brand.slug, brand.name);
  const date = formatArticleDate(article.publishedAt, locale);

  return (
    <article>
      <div className="border-b border-amber-600/30 bg-amber-500/10">
        <Container className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs text-amber-900 dark:text-amber-200">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <EyeOff aria-hidden className="size-3.5" />
            Preview — private link, not indexed. Status: {article.status}
            {article.status === "PUBLISHED" && article.publishedAt
              ? ` · publish time ${formatArticleDate(article.publishedAt, locale)}`
              : ""}
          </span>
          <span className="font-mono uppercase tracking-[0.14em]">noindex · nofollow</span>
        </Container>
      </div>

      <header className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative max-w-3xl py-10 sm:py-14">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/90 px-2.5 py-1 text-[11px] font-medium text-foreground/80">
              <span
                aria-hidden
                className={cn("size-1.5 rounded-full", BRAND_DOTS[brand.code] ?? "bg-brand")}
              />
              {brandName}
            </span>
            {date ? (
              <time
                dateTime={article.publishedAt ?? undefined}
                className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground"
              >
                {date}
              </time>
            ) : null}
          </div>

          <h1 className="mt-4 text-balance font-heading text-3xl font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-5xl">
            {copy.title}
          </h1>
          {copy.excerpt ? (
            <p className="mt-4 text-pretty text-base leading-relaxed text-foreground/75 sm:text-lg">
              {copy.excerpt}
            </p>
          ) : null}
          {article.author?.name ? (
            <p className="mt-5 text-sm text-muted-foreground">
              {dict.blog.by} {article.author.name}
            </p>
          ) : null}
        </Container>
      </header>

      {article.coverImage ? (
        <Container className="max-w-4xl pt-8 sm:pt-10">
          <div className="overflow-hidden rounded-2xl border border-border bg-muted">
            <Image
              src={mediaUrl(article.coverImage)}
              alt=""
              width={1280}
              height={720}
              unoptimized
              sizes="(min-width: 1024px) 896px, 100vw"
              className="aspect-video w-full object-cover"
            />
          </div>
        </Container>
      ) : null}

      <Container className="max-w-3xl py-10 sm:py-14">
        {bodyHtml ? (
          <div
            className="article-content"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        ) : copy.excerpt ? (
          <p className="text-lg leading-relaxed text-foreground/80">{copy.excerpt}</p>
        ) : null}
      </Container>
    </article>
  );
}
