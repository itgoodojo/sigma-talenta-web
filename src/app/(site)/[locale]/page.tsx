import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { ChapterCard, accentStyles } from "@/components/sections/chapter-card";
import { ClientsWall } from "@/components/sections/clients-wall";
import { getDictionary } from "@/i18n";
import { isLocale, localePath, type Locale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { getPublicList } from "@/lib/api";
import type { Chapter } from "@/lib/types";
import {
  CHAPTER_ACCENTS,
  CHAPTER_NAMES,
  CHAPTER_SLUGS,
  chapterLogo,
  chapterSubdomain,
} from "@/lib/chapters";

const CONTACT_EMAIL = "solutions@sigma-talenta.com";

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
    path: "/",
    title: dict.meta.title,
    description: dict.meta.description,
    absoluteTitle: true,
  });
}

/** Chapters come from the MAIN product CMS. If the API is down, the portal still renders. */
async function loadChapters(): Promise<Chapter[]> {
  try {
    const { items } = await getPublicList<Chapter>("/chapters?limit=50");
    const ordered = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
    if (ordered.length > 0) return ordered;
  } catch (err) {
    console.error("Failed to load chapters, using static fallback:", err);
  }
  return CHAPTER_SLUGS.map((slug, index) => ({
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
    sortOrder: index + 1,
    status: "ACTIVE",
    createdAt: "",
    updatedAt: "",
  }));
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);
  const chapters = await loadChapters();
  const { hero, facts, chapters: chaptersCopy, why, clients, about, cta } = dict.home;

  return (
    <>
      {/* Hero: group statement on the left, the three-door chapter index on the right */}
      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative">
          <div className="grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="min-w-0">
              <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
                {hero.eyebrow}
              </p>
              <h1 className="mt-5 font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl lg:text-6xl">
                {hero.titleLead}
                <span className="block text-brand-deep">{hero.titleAccent}</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-foreground/70 sm:text-lg">
                {hero.lead}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild variant="brand" size="cta">
                  <Link href="#chapters">
                    {hero.chaptersCta}
                    <ArrowRight aria-hidden />
                  </Link>
                </Button>
                <Button asChild variant="brand-outline" size="cta">
                  <Link href={localePath(locale as Locale, "/contact")}>
                    {hero.contactCta}
                  </Link>
                </Button>
              </div>
            </div>

            <nav
              aria-label={hero.indexLabel}
              className="min-w-0 rounded-2xl border border-border bg-card/85 p-2 shadow-[0_24px_60px_-36px_rgba(18,51,44,0.45)] backdrop-blur-sm"
            >
              <div className="flex items-center justify-between px-4 pb-2 pt-3">
                <span className="font-mono text-[0.65rem] font-medium uppercase tracking-[0.2em] text-foreground/75">
                  {hero.indexLabel}
                </span>
                <span className="font-mono text-[0.65rem] text-foreground/75">
                  {chaptersCopy.range}
                </span>
              </div>
              <ul className="divide-y divide-border/80">
                {chapters.map((chapter, index) => {
                  const accent = accentStyles(chapter.accent);
                  const logo = chapterLogo(chapter.slug);
                  return (
                    <li key={chapter.id}>
                      <Link
                        href={localePath(locale as Locale, `/${chapter.slug}`)}
                        className="group flex items-center gap-3 rounded-xl px-4 py-4 transition-colors hover:bg-muted/70 sm:gap-4"
                      >
                        <span className={`shrink-0 font-mono text-xs font-medium ${accent.text}`}>
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="hidden h-10 w-[4.5rem] shrink-0 items-center justify-center rounded-lg border border-border bg-white px-2 sm:flex">
                          <Image
                            src={logo.src}
                            alt={logo.alt}
                            width={logo.width}
                            height={logo.height}
                            loading="eager"
                            className="h-6 w-auto object-contain"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-heading text-base font-semibold leading-snug text-ink">
                            {chapter.name}
                          </span>
                          {chapter.tagline ? (
                            <span className="mt-0.5 block truncate text-xs text-foreground/75">
                              {chapter.tagline}
                            </span>
                          ) : null}
                        </span>
                        <ArrowUpRight
                          aria-hidden
                          className="size-4 shrink-0 text-foreground/30 transition-colors group-hover:text-brand-deep"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <dl className="relative grid grid-cols-1 divide-y divide-border/70 border-t border-border/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {facts.map((fact) => (
              <div key={fact.label} className="flex items-baseline gap-3 px-0 py-5 sm:px-6 sm:first:pl-0">
                <dt className="sr-only">{fact.label}</dt>
                <dd className="font-heading text-2xl font-semibold tracking-[-0.01em] text-ink">
                  {fact.value}
                </dd>
                <dd className="text-xs uppercase tracking-[0.12em] text-foreground/75">
                  {fact.label}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Chapters */}
      <section id="chapters" className="scroll-mt-20">
        <Container className="py-16 sm:py-20">
          <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
                {chaptersCopy.eyebrow}
              </p>
              <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
                {chaptersCopy.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground/70">
                {chaptersCopy.lead}
              </p>
            </div>
            <span className="shrink-0 font-mono text-xs text-foreground/75">
              {chaptersCopy.range}
            </span>
          </div>

          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {chapters.map((chapter, index) => (
              <li key={chapter.id}>
                <ChapterCard
                  chapter={chapter}
                  number={String(index + 1).padStart(2, "0")}
                  locale={locale as Locale}
                  openLabel={chaptersCopy.open}
                />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Why Sigma Talenta — dark navy band */}
      <section id="why" className="relative overflow-hidden bg-ink text-white">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
        <Container className="relative grid gap-12 py-16 sm:py-20 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-light">
              {why.eyebrow}
            </p>
            <h2 className="mt-4 font-heading text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">
              {why.title}
            </h2>
            <blockquote className="mt-8 border-l-2 border-brand-light/60 pl-5">
              <p className="font-heading text-xl leading-snug text-white/90">“{why.quote}”</p>
              <footer className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-white/55">
                — {why.quoteAuthor}
              </footer>
            </blockquote>
            <Button asChild variant="brand" size="cta" className="mt-8">
              <Link href={localePath(locale as Locale, "/about")}>
                {why.cta}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>

          <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {why.points.map((point, index) => (
              <li key={point.title}>
                <span className="font-mono text-xs font-medium text-brand-light">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-heading text-lg font-semibold tracking-[-0.01em]">
                  {point.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{point.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Clients */}
      <section id="clients" className="scroll-mt-20">
        <Container className="py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
              {clients.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
              {clients.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground/70">{clients.lead}</p>
          </div>
          <div className="mt-8">
            <ClientsWall label={clients.altLabel} />
          </div>
        </Container>
      </section>

      {/* About teaser */}
      <section className="border-y border-border bg-paper">
        <Container className="grid gap-6 py-14 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <div>
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
              {about.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
              {about.title}
            </h2>
          </div>
          <div>
            <p className="text-base leading-relaxed text-foreground/75">{about.lead}</p>
            <Link
              href={localePath(locale as Locale, "/about")}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-deep transition-colors hover:text-ink"
            >
              {about.cta}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section>
        <Container className="py-16 sm:py-20">
          <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
                {cta.eyebrow}
              </p>
              <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
                {cta.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground/70">{cta.lead}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild variant="brand" size="cta">
                <Link href={localePath(locale as Locale, "/contact")}>
                  {cta.button}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="brand-outline" size="cta">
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
