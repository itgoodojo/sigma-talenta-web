import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Newspaper } from "lucide-react";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { ArticleCard } from "@/components/sections/article-card";
import { getDictionary } from "@/i18n";
import { isLocale, localePath, type Locale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { loadBlogArticles } from "@/lib/articles";
import {
  CHAPTER_NAMES,
  CHAPTER_SLUGS,
  PRODUCT_CODE_TO_CHAPTER,
} from "@/lib/chapters";
import { cn } from "@/lib/utils";

const BRAND_CODES: Record<string, string> = {
  PROFESSIONAL: PRODUCT_CODE_TO_CHAPTER.PROFESSIONAL,
  MANPOWER: PRODUCT_CODE_TO_CHAPTER.MANPOWER,
  HOSPITALITY: PRODUCT_CODE_TO_CHAPTER.HOSPITALITY,
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildLocalizedMetadata({
    locale,
    path: "/blog",
    title: dict.blog.title,
    description: dict.blog.lead,
  });
}

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ brand?: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const sp = await searchParams;

  const brandParam = sp.brand?.toUpperCase();
  const activeBrand =
    brandParam && Object.keys(BRAND_CODES).includes(brandParam) ? brandParam : "";

  const { items, failed } = await loadBlogArticles();
  const articles = activeBrand
    ? items.filter((article) => article.product?.code === activeBrand)
    : items;

  return (
    <>
      <JsonLd
        data={breadcrumbSchema(locale, [
          { name: dict.nav.home, path: "/" },
          { name: dict.nav.blog, path: "/blog" },
        ])}
      />

      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative py-14 text-center sm:py-20">
          <p className="inline-flex items-center gap-2.5 font-mono text-[0.7rem] font-medium uppercase tracking-[0.2em] text-brand-deep">
            <span aria-hidden className="size-1.5 rounded-full bg-brand" />
            {dict.blog.eyebrow}
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl text-balance font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
            {dict.blog.title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-foreground/75 sm:text-lg">
            {dict.blog.lead}
          </p>
        </Container>
      </section>

      <Container className="py-10 sm:py-14">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={localePath(locale, "/blog")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              !activeBrand
                ? "border-brand bg-brand text-white"
                : "border-border text-foreground/75 hover:border-brand/50 hover:text-foreground",
            )}
          >
            {dict.blog.filterAll}
          </Link>
          {CHAPTER_SLUGS.map((slug) => {
            const code = Object.keys(BRAND_CODES).find(
              (key) => BRAND_CODES[key] === slug,
            );
            if (!code) return null;
            const active = activeBrand === code;
            return (
              <Link
                key={slug}
                href={`${localePath(locale, "/blog")}?brand=${code}`}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-brand bg-brand text-white"
                    : "border-border text-foreground/75 hover:border-brand/50 hover:text-foreground",
                )}
              >
                {CHAPTER_NAMES[slug]}
              </Link>
            );
          })}
        </div>

        {failed ? (
          <div className="mt-10 rounded-3xl border border-border bg-card px-6 py-14 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <Newspaper aria-hidden className="size-5" />
            </span>
            <h2 className="mt-4 font-heading text-xl font-semibold text-ink">
              {dict.blog.errorTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {dict.blog.errorMessage}
            </p>
          </div>
        ) : articles.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-border bg-card px-6 py-14 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <Newspaper aria-hidden className="size-5" />
            </span>
            <h2 className="mt-4 font-heading text-xl font-semibold text-ink">
              {dict.blog.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {dict.blog.emptyMessage}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {CHAPTER_SLUGS.map((slug) => (
                <Button
                  key={slug}
                  asChild
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-full px-4"
                >
                  <Link href={localePath(locale, `/${slug}`)}>
                    {CHAPTER_NAMES[slug]}
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} locale={locale} dict={dict} />
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
