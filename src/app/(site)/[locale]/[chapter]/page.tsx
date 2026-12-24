import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { accentStyles } from "@/components/sections/chapter-card";
import { getDictionary } from "@/i18n";
import { formatMessage, isLocale, localePath, type Locale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { SloganLine } from "@/components/layout/slogan";
import { breadcrumbSchema } from "@/lib/schema";
import { getPublic, getPublicList } from "@/lib/api";
import type { Chapter, Service } from "@/lib/types";
import {
  CHAPTER_ACCENTS,
  CHAPTER_FALLBACK,
  CHAPTER_NAMES,
  CHAPTER_SERVICE_FALLBACK,
  CHAPTER_SLUGS,
  chapterLogo,
  chapterSubdomain,
  isChapterSlug,
  type ChapterSlug,
} from "@/lib/chapters";
import { cn } from "@/lib/utils";

const CONTACT_EMAIL = "solutions@sigma-talenta.com";

export function generateStaticParams() {
  return CHAPTER_SLUGS.map((chapter) => ({ chapter }));
}

function fallbackChapter(slug: ChapterSlug): Chapter {
  const copy = CHAPTER_FALLBACK[slug];
  return {
    id: slug,
    productId: "",
    name: CHAPTER_NAMES[slug],
    slug,
    tagline: copy.tagline,
    summary: copy.summary,
    highlights: copy.highlights,
    subdomainUrl: chapterSubdomain(slug),
    productCode: copy.productCode,
    accent: CHAPTER_ACCENTS[slug],
    image: null,
    sortOrder: CHAPTER_SLUGS.indexOf(slug) + 1,
    status: "ACTIVE",
    createdAt: "",
    updatedAt: "",
  };
}

/**
 * Always resolves: valid slugs are limited to the three brands, so API
 * failures (or an API deployment without the chapters endpoint) fall back to
 * static content instead of turning the page into a 404.
 */
async function loadChapter(slug: ChapterSlug): Promise<Chapter> {
  try {
    const chapter = await getPublic<Chapter>(`/chapters/${slug}`);
    if (chapter && chapter.name) {
      return { ...chapter, name: CHAPTER_NAMES[slug] };
    }
  } catch (err) {
    console.error(`Failed to load brand "${slug}", using static fallback:`, err);
  }
  return fallbackChapter(slug);
}

async function loadServices(
  productCode: string | null,
  slug: ChapterSlug,
): Promise<Service[]> {
  const fallback = CHAPTER_SERVICE_FALLBACK[slug].map((item, index) => ({
    id: `${slug}-fallback-${index}`,
    productId: "",
    title: item.title,
    slug: `${slug}-${index}`,
    shortDescription: item.shortDescription,
    description: null,
    icon: null,
    image: null,
    sortOrder: index + 1,
    status: "ACTIVE" as const,
    createdAt: "",
    updatedAt: "",
  }));
  if (!productCode) return fallback;
  try {
    const { items } = await getPublicList<Service>("/services?limit=50", {
      productCode,
    });
    if (items.length > 0) return [...items].sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    console.error(`Failed to load services for "${productCode}":`, err);
  }
  return fallback;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; chapter: string }>;
}): Promise<Metadata> {
  const { locale, chapter } = await params;
  if (!isLocale(locale) || !isChapterSlug(chapter)) return {};
  const dict = getDictionary(locale);
  const data = await loadChapter(chapter);
  return buildLocalizedMetadata({
    locale,
    path: `/${chapter}`,
    title: data.name,
    description: data.summary ?? data.tagline ?? `${data.name} — ${dict.meta.description}`,
    absoluteTitle: true,
  });
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ locale: string; chapter: string }>;
}) {
  const { locale, chapter: chapterParam } = await params;
  if (!isLocale(locale) || !isChapterSlug(chapterParam)) notFound();
  const chapterSlug = chapterParam;
  const chapter = await loadChapter(chapterSlug);

  const services = await loadServices(chapter.productCode, chapterSlug);
  const dict = getDictionary(locale as Locale);
  const copy = dict.chapter;
  const accent = accentStyles(chapter.accent);
  const siteUrl = chapter.subdomainUrl ?? chapterSubdomain(chapterSlug);
  const host = siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const highlights = chapter.highlights ?? [];
  const logo = chapterLogo(chapterSlug);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema(locale as Locale, [
          { name: dict.nav.home, path: "/" },
          { name: chapter.name, path: `/${chapterSlug}` },
        ])}
      />
      {/* Header + structured facts — centered */}
      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative py-12 text-center sm:py-16">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center justify-center gap-2 text-xs text-foreground/75"
          >
            <Link
              href={localePath(locale as Locale, "/")}
              className="transition-colors hover:text-brand-deep"
            >
              {copy.breadcrumbHome}
            </Link>
            <span aria-hidden>/</span>
            <span aria-current="page" className="text-foreground/85">
              {chapter.name}
            </span>
          </nav>

          <span className="mx-auto mt-8 flex h-20 w-fit items-center justify-center rounded-2xl border border-group-blue/20 bg-[linear-gradient(135deg,#ffffff_0%,#eaf0fd_100%)] px-5 shadow-[0_16px_36px_-20px_rgba(0,40,129,0.55)]">
            <Image
              src={logo.src}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              loading="eager"
              className="h-12 w-auto object-contain"
            />
          </span>

          <p className="mt-6 font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
            {copy.eyebrow} · {dict.nav[chapterSlug]}
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
            {chapter.name}
          </h1>
          {chapter.tagline ? (
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-foreground/75">
              {chapter.tagline}
            </p>
          ) : null}
          <SloganLine variant="compact" className="mt-5" />

          <dl className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-6 border-t border-border/70 pt-6 sm:grid-cols-3">
            <div className="min-w-0">
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/75">
                {copy.facts.site}
              </dt>
              <dd className="mt-1.5 truncate font-mono text-sm">
                <a href={siteUrl} className="text-brand-deep transition-colors hover:text-ink">
                  {host}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/75">
                {copy.facts.services}
              </dt>
              <dd className="mt-1.5 font-mono text-sm text-ink">{services.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/75">
                {copy.facts.contact}
              </dt>
              <dd className="mt-1.5 truncate text-sm">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-brand-deep transition-colors hover:text-ink"
                >
                  {CONTACT_EMAIL}
                </a>
              </dd>
            </div>
          </dl>
        </Container>
      </section>

      {/* At a glance + brand site card — centered */}
      <section>
        <Container className="py-14 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
              {copy.glance}
            </p>
            {chapter.summary ? (
              <p className="mt-4 text-lg leading-relaxed text-foreground/80">
                {chapter.summary}
              </p>
            ) : null}

            {highlights.length > 0 ? (
              <ul className="mt-8 grid gap-3 text-left sm:grid-cols-2">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm leading-snug text-foreground/85"
                  >
                    <span
                      aria-hidden
                      className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", accent.dot)}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="mx-auto mt-10 max-w-xl overflow-hidden rounded-2xl border border-border bg-card text-center">
            <span aria-hidden className={cn("block h-1 w-full", accent.bar)} />
            <div className="p-6 sm:p-7">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-foreground/75">
                {copy.siteCard.label}
              </p>
              <p className="mt-2 break-all font-heading text-xl font-semibold tracking-[-0.01em] text-ink">
                {host}
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-foreground/75">
                {copy.siteCard.note}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button asChild variant="brand" size="cta">
                  <a href={siteUrl}>
                    {copy.visitSite}
                    <ArrowUpRight aria-hidden />
                  </a>
                </Button>
                <Button asChild variant="brand-outline" size="cta">
                  <Link href={localePath(locale as Locale, "/contact")}>
                    {copy.siteCard.contactCta}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Services published by this brand — centered */}
      <section className="border-y border-border bg-paper">
        <Container className="py-14 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
              {copy.services.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
              {copy.services.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground/75">
              {copy.services.lead}
            </p>
            <p className="mt-3 font-mono text-xs text-foreground/75">
              {formatMessage(copy.services.count, { count: services.length })}
            </p>
          </div>

          {services.length > 0 ? (
            <>
              <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                  <li
                    key={service.id}
                    className="flex h-full flex-col items-center rounded-2xl border border-border bg-card p-6 text-center"
                  >
                    <span aria-hidden className={cn("h-1 w-8 rounded-full", accent.dot)} />
                    <h3 className="mt-4 font-heading text-base font-semibold leading-snug tracking-[-0.01em] text-ink">
                      {service.title}
                    </h3>
                    {service.shortDescription ? (
                      <p className="mt-2 text-sm leading-relaxed text-foreground/75">
                        {service.shortDescription}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex justify-center">
                <Button asChild variant="brand-outline" size="cta">
                  <a href={siteUrl}>
                    {copy.allServices}
                    <ArrowRight aria-hidden />
                  </a>
                </Button>
              </div>
            </>
          ) : (
            <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-dashed border-border bg-card p-8 text-center sm:p-10">
              <h3 className="font-heading text-lg font-semibold tracking-[-0.01em] text-ink">
                {copy.services.emptyTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-foreground/75">
                {copy.services.emptyLead}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button asChild variant="brand" size="cta">
                  <a href={siteUrl}>
                    {copy.visitSite}
                    <ArrowUpRight aria-hidden />
                  </a>
                </Button>
                <Button asChild variant="brand-outline" size="cta">
                  <Link href={localePath(locale as Locale, "/contact")}>
                    {copy.siteCard.contactCta}
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* Closing CTA — centered */}
      <section>
        <Container className="py-14 sm:py-16">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 rounded-2xl border border-border bg-card p-8 text-center sm:p-10">
            <div className="max-w-xl">
              <h2 className="font-heading text-2xl font-semibold tracking-[-0.01em] text-ink">
                {copy.closing.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/75">
                {copy.closing.lead}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button asChild variant="brand" size="cta">
                <a href={siteUrl}>
                  {copy.visitSite}
                  <ArrowUpRight aria-hidden />
                </a>
              </Button>
              <Button asChild variant="brand-outline" size="cta">
                <a href={`mailto:${CONTACT_EMAIL}`}>
                  <Mail aria-hidden />
                  {CONTACT_EMAIL}
                </a>
              </Button>
            </div>
            <Link
              href={localePath(locale as Locale, "/")}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-deep transition-colors hover:text-ink"
            >
              <ArrowLeft aria-hidden className="size-4" />
              {copy.backHome}
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
