import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/i18n";
import { formatMessage, isLocale, localePath, type Locale } from "@/i18n/config";
import { buildLocalizedMetadata, absoluteUrl } from "@/lib/seo";
import { breadcrumbSchema, ORGANIZATION_ID } from "@/lib/schema";
import {
  articleBrand,
  formatArticleDate,
  loadBlogArticle,
  localizeArticle,
  localizeArticleSeo,
} from "@/lib/articles";
import { articleBodyHtml } from "@/lib/article-html";
import { CHAPTER_NAMES, chapterLogo, type ChapterSlug } from "@/lib/chapters";
import { mediaUrl } from "@/lib/media";
import { BRAND_DOTS } from "@/lib/product-brand";
import { cn } from "@/lib/utils";

function articleBrandName(slug: ChapterSlug | null, fallback: string): string {
  return slug ? CHAPTER_NAMES[slug] : fallback;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const article = await loadBlogArticle(slug);
  if (!article) return {};
  const seo = localizeArticleSeo(article, locale);
  const image = seo.ogImage ? absoluteUrl(mediaUrl(seo.ogImage)) : undefined;
  return buildLocalizedMetadata({
    locale,
    path: `/blog/${article.slug}`,
    title: seo.metaTitle,
    description: seo.metaDescription,
    type: "article",
    image,
  });
}

export default async function BlogArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ brand?: string }>;
}) {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const sp = await searchParams;
  const brandParam = typeof sp.brand === "string" ? sp.brand : undefined;

  const article = await loadBlogArticle(slug, brandParam);
  if (!article) notFound();

  const copy = localizeArticle(article, locale);
  const seo = localizeArticleSeo(article, locale);
  const bodyHtml = articleBodyHtml(copy.content);
  const brand = articleBrand(article);
  const brandName = articleBrandName(brand.slug, brand.name);
  const logo = brand.slug ? chapterLogo(brand.slug) : null;
  const date = formatArticleDate(article.publishedAt, locale);
  const brandHref = brand.slug ? localePath(locale, `/${brand.slug}`) : null;
  const canonicalHref = localePath(locale, `/blog/${article.slug}`);

  const postingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: seo.metaTitle,
    description: seo.metaDescription,
    inLanguage: locale,
    datePublished: article.publishedAt ?? undefined,
    dateModified: article.updatedAt,
    image: seo.ogImage ? absoluteUrl(mediaUrl(seo.ogImage)) : undefined,
    author: article.author?.name
      ? { "@type": "Person", name: article.author.name }
      : { "@type": "Organization", name: brandName, "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
    mainEntityOfPage: absoluteUrl(canonicalHref),
  };

  return (
    <>
      <JsonLd data={postingSchema} />
      <JsonLd
        data={breadcrumbSchema(locale, [
          { name: dict.nav.home, path: "/" },
          { name: dict.nav.blog, path: "/blog" },
          { name: copy.title, path: `/blog/${article.slug}` },
        ])}
      />

      <article>
        <header className="relative overflow-hidden border-b border-border bg-paper">
          <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
          <Container className="relative max-w-3xl py-10 sm:py-14">
            <Link
              href={localePath(locale, "/blog")}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-brand-deep"
            >
              <ArrowLeft aria-hidden className="size-4" />
              {dict.blog.back}
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-3">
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

        {brandHref ? (
          <Container className="max-w-3xl pb-14 sm:pb-20">
            <section className="relative overflow-hidden rounded-3xl border border-border bg-paper p-6 sm:p-10">
              {logo ? (
                <span aria-hidden className="pointer-events-none absolute -bottom-8 -right-6 opacity-[0.12] dark:opacity-[0.16]">
                  <Image
                    src={logo.emblem.src}
                    alt=""
                    width={logo.emblem.width}
                    height={logo.emblem.height}
                    className="h-44 w-auto dark:hidden"
                  />
                  <Image
                    src={logo.emblem.darkSrc}
                    alt=""
                    width={logo.emblem.width}
                    height={logo.emblem.height}
                    className="hidden h-44 w-auto dark:block"
                  />
                </span>
              ) : null}
              <div className="relative max-w-xl">
                <p className="inline-flex items-center gap-2 font-mono text-[0.65rem] font-medium uppercase tracking-[0.18em] text-brand-deep">
                  <span aria-hidden className="size-1.5 rounded-full bg-brand" />
                  {brandName}
                </p>
                <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink">
                  {formatMessage(dict.blog.ctaTitle, { brand: brandName })}
                </h2>
                <p className="mt-2 text-sm leading-6 text-foreground/75">
                  {formatMessage(dict.blog.ctaBody, { brand: brandName })}
                </p>
                <Button asChild variant="brand" size="cta" className="mt-5 h-10 px-5 text-[0.8rem]">
                  <Link href={brandHref}>
                    {formatMessage(dict.blog.ctaButton, { brand: brandName })}
                    <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </Button>
              </div>
            </section>
          </Container>
        ) : null}
      </article>
    </>
  );
}
