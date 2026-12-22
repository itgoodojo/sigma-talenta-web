import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { accentStyles } from "@/components/sections/chapter-card";
import { getDictionary } from "@/i18n";
import { formatMessage, isLocale, localePath, type Locale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { ApiRequestError, getPublic, getPublicList } from "@/lib/api";
import type { Chapter, Service } from "@/lib/types";
import {
  CHAPTER_ACCENTS,
  CHAPTER_NAMES,
  CHAPTER_SLUGS,
  chapterNumber,
  chapterSubdomain,
  isChapterSlug,
  type ChapterSlug,
} from "@/lib/chapters";
import { cn } from "@/lib/utils";

const CONTACT_EMAIL = "solutions@sigma-talenta.com";
const TOTAL = String(CHAPTER_SLUGS.length).padStart(2, "0");

export function generateStaticParams() {
  return CHAPTER_SLUGS.map((chapter) => ({ chapter }));
}

function fallbackChapter(slug: ChapterSlug): Chapter {
  return {
    id: slug,
    productId: "",
    name: CHAPTER_NAMES[slug],
    slug,
    tagline: null,
    summary: null,
    highlights: null,
    subdomainUrl: chapterSubdomain(slug),
    productCode: slug.toUpperCase(),
    accent: CHAPTER_ACCENTS[slug],
    image: null,
    sortOrder: CHAPTER_SLUGS.indexOf(slug) + 1,
    status: "ACTIVE",
    createdAt: "",
    updatedAt: "",
  };
}

/** null = the API explicitly says this chapter does not exist (→ 404). */
async function loadChapter(slug: ChapterSlug): Promise<Chapter | null> {
  try {
    return await getPublic<Chapter>(`/chapters/${slug}`);
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 404) return null;
    console.error(`Failed to load chapter "${slug}", using static fallback:`, err);
    return fallbackChapter(slug);
  }
}

async function loadServices(productCode: string | null): Promise<Service[]> {
  if (!productCode) return [];
  try {
    const { items } = await getPublicList<Service>("/services?limit=50", {
      productCode,
    });
    return [...items].sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    console.error(`Failed to load services for "${productCode}":`, err);
    return [];
  }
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
  if (!data) return {};
  return buildLocalizedMetadata({
    locale,
    path: `/${chapter}`,
    title: data.name,
    description: data.tagline ?? data.summary ?? `${data.name} — ${dict.meta.description}`,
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
  if (!chapter) notFound();

  const services = await loadServices(chapter.productCode);
  const dict = getDictionary(locale as Locale);
  const copy = dict.chapter;
  const accent = accentStyles(chapter.accent);
  const siteUrl = chapter.subdomainUrl ?? chapterSubdomain(chapterSlug);
  const host = siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const number = chapterNumber(chapterSlug);
  const highlights = chapter.highlights ?? [];

  return (
    <>
      {/* Header + structured facts */}
      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-foreground/65">
            <Link
              href={localePath(locale as Locale, "/")}
              className="transition-colors hover:text-brass-deep"
            >
              {copy.breadcrumbHome}
            </Link>
            <span aria-hidden>/</span>
            <span aria-current="page" className="text-foreground/80">
              {chapter.name}
            </span>
          </nav>

          <p className="mt-8 font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
            {copy.eyebrow} {number} / {TOTAL} · {dict.nav[chapterSlug]}
          </p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-navy sm:text-5xl">
            {chapter.name}
          </h1>
          {chapter.tagline ? (
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-foreground/75">
              {chapter.tagline}
            </p>
          ) : null}

          <dl className="mt-10 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-border/70 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/65">
                {copy.facts.chapter}
              </dt>
              <dd className="mt-1.5 font-mono text-sm text-navy">
                {number} / {TOTAL}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/65">
                {copy.facts.site}
              </dt>
              <dd className="mt-1.5 truncate font-mono text-sm">
                <a href={siteUrl} className="text-brass-deep transition-colors hover:text-navy">
                  {host}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/65">
                {copy.facts.services}
              </dt>
              <dd className="mt-1.5 font-mono text-sm text-navy">
                {String(services.length).padStart(2, "0")}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/65">
                {copy.facts.contact}
              </dt>
              <dd className="mt-1.5 truncate text-sm">
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-brass-deep transition-colors hover:text-navy">
                  {CONTACT_EMAIL}
                </a>
              </dd>
            </div>
          </dl>
        </Container>
      </section>

      {/* At a glance + chapter site card */}
      <section>
        <Container className="grid gap-10 py-14 sm:py-16 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="min-w-0">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
              {copy.glance}
            </p>
            {chapter.summary ? (
              <p className="mt-4 text-lg leading-relaxed text-foreground/80">
                {chapter.summary}
              </p>
            ) : null}

            {highlights.length > 0 ? (
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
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

          <aside className="min-w-0">
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              <span aria-hidden className={cn("block h-1 w-full", accent.bar)} />
              <div className="p-6">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-foreground/65">
                  {copy.siteCard.label}
                </p>
                <p className="mt-2 break-all font-heading text-xl font-semibold tracking-[-0.01em] text-navy">
                  {host}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-foreground/70">
                  {copy.siteCard.note}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button asChild variant="brass" size="cta">
                    <a href={siteUrl}>
                      {copy.visitSite}
                      <ArrowUpRight aria-hidden />
                    </a>
                  </Button>
                  <Button asChild variant="brass-outline" size="cta">
                    <Link href={localePath(locale as Locale, "/contact")}>
                      {copy.siteCard.contactCta}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </aside>
        </Container>
      </section>

      {/* Services published by this chapter */}
      <section className="border-y border-border bg-paper">
        <Container className="py-14 sm:py-16">
          <div className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
                {copy.services.eyebrow}
              </p>
              <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-navy sm:text-3xl">
                {copy.services.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground/70">
                {copy.services.lead}
              </p>
            </div>
            <span className="shrink-0 font-mono text-xs text-foreground/60">
              {formatMessage(copy.services.count, { count: services.length })}
            </span>
          </div>

          {services.length > 0 ? (
            <>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((service, index) => (
                  <li
                    key={service.id}
                    className="flex h-full flex-col rounded-2xl border border-border bg-card p-5"
                  >
                    <span className={cn("font-mono text-[0.65rem] font-medium", accent.text)}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-3 font-heading text-base font-semibold leading-snug tracking-[-0.01em] text-navy">
                      {service.title}
                    </h3>
                    {service.shortDescription ? (
                      <p className="mt-2 text-sm leading-relaxed text-foreground/70">
                        {service.shortDescription}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Button asChild variant="brass-outline" size="cta">
                  <a href={siteUrl}>
                    {copy.allServices}
                    <ArrowRight aria-hidden />
                  </a>
                </Button>
              </div>
            </>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-border bg-card p-8 sm:p-10">
              <h3 className="font-heading text-lg font-semibold tracking-[-0.01em] text-navy">
                {copy.services.emptyTitle}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-foreground/70">
                {copy.services.emptyLead}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild variant="brass" size="cta">
                  <a href={siteUrl}>
                    {copy.visitSite}
                    <ArrowUpRight aria-hidden />
                  </a>
                </Button>
                <Button asChild variant="brass-outline" size="cta">
                  <Link href={localePath(locale as Locale, "/contact")}>
                    {copy.siteCard.contactCta}
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* Closing CTA */}
      <section>
        <Container className="py-14 sm:py-16">
          <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="font-heading text-2xl font-semibold tracking-[-0.01em] text-navy">
                {copy.closing.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/70">
                {copy.closing.lead}
              </p>
              <Link
                href={localePath(locale as Locale, "/")}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brass-deep transition-colors hover:text-navy"
              >
                <ArrowLeft aria-hidden className="size-4" />
                {copy.backHome}
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild variant="brass" size="cta">
                <a href={siteUrl}>
                  {copy.visitSite}
                  <ArrowUpRight aria-hidden />
                </a>
              </Button>
              <Button asChild variant="brass-outline" size="cta">
                <a href={`mailto:${CONTACT_EMAIL}`}>
                  <Mail aria-hidden />
                  {CONTACT_EMAIL}
                </a>
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
