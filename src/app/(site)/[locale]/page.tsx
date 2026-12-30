import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Mail } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { ChapterCard } from "@/components/sections/chapter-card";
import { ClientsWall } from "@/components/sections/clients-wall";
import { GroupNetwork } from "@/components/lottie/group-network";
import { FALLBACK_CLIENTS, type ClientTile } from "@/content/clients";
import { getDictionary } from "@/i18n";
import { isLocale, localePath, type Locale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { SloganLine } from "@/components/layout/slogan";
import { getPublicList } from "@/lib/api";
import { getSiteSettings } from "@/lib/site-settings";
import type { Chapter, Client } from "@/lib/types";
import {
  CHAPTER_ACCENTS,
  CHAPTER_FALLBACK,
  CHAPTER_NAMES,
  CHAPTER_SLUGS,
  chapterSubdomain,
  isChapterSlug,
} from "@/lib/chapters";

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

/** Specialist brands come from the MAIN product CMS. If the API is down, the portal still renders. */
async function loadChapters(): Promise<Chapter[]> {
  try {
    const { items } = await getPublicList<Chapter>("/chapters?limit=50");
    const ordered = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
    if (ordered.length > 0) {
      return ordered.map((chapter) =>
        isChapterSlug(chapter.slug)
          ? { ...chapter, name: CHAPTER_NAMES[chapter.slug] }
          : chapter,
      );
    }
  } catch (err) {
    console.error("Failed to load brands, using static fallback:", err);
  }
  return CHAPTER_SLUGS.map((slug, index) => {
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
      sortOrder: index + 1,
      status: "ACTIVE",
      createdAt: "",
      updatedAt: "",
    };
  });
}

/**
 * Clients come from the DB (all brands' ACTIVE clients, aggregated by the API
 * for MAIN). While the DB list is empty — or the API is unreachable — the site
 * shows the legacy logos so the clients wall never goes blank.
 */
async function loadClients(): Promise<ClientTile[]> {
  try {
    const { items } = await getPublicList<Client>("/clients?limit=100");
    if (items.length > 0) {
      return items.map((client) => ({
        id: client.id,
        name: client.name,
        logoUrl: client.logoUrl,
        product: client.product,
      }));
    }
  } catch (err) {
    console.error("Failed to load clients, using static fallback:", err);
  }
  return FALLBACK_CLIENTS;
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);
  const [chapters, clientTiles, settings] = await Promise.all([
    loadChapters(),
    loadClients(),
    getSiteSettings(),
  ]);
  const contactEmail = settings.contactEmail;
  const { hero, facts, why, clients, about, cta } = dict.home;

  return (
    <>
      {/* Hero: centered company statement with the three brand cards */}
      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative py-14 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
              {hero.eyebrow}
            </p>
            <h1 className="mt-5 font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl lg:text-6xl">
              {hero.titleLead}
              <span className="block text-brand-deep">{hero.titleAccent}</span>
            </h1>
            <SloganLine className="mt-5" />
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-foreground/75 sm:text-lg">
              {hero.lead}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild variant="brand" size="cta">
                <Link href="#brands">
                  {hero.divisionsCta}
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

          <ul
            id="brands"
            className="mt-12 grid scroll-mt-28 gap-5 text-left md:grid-cols-3 lg:mt-14"
          >
            {chapters.map((chapter) => (
              <li key={chapter.id}>
                <ChapterCard
                  chapter={chapter}
                  locale={locale as Locale}
                  openLabel={hero.openLabel}
                />
              </li>
            ))}
          </ul>

          <dl className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-6 border-t border-border/70 pt-8 text-center sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col items-center">
                <dt className="sr-only">{fact.label}</dt>
                <dd className="font-heading text-3xl font-semibold tracking-[-0.01em] text-ink">
                  {fact.value}
                </dd>
                <dd className="mt-1 text-xs uppercase tracking-[0.12em] text-foreground/75">
                  {fact.label}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Why Sigma Talenta Group — dark band, centered */}
      <section id="why" className="relative overflow-hidden bg-deep text-white">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
        <Container className="relative py-16 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <GroupNetwork className="mb-3 max-w-[460px]" />
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-light">
              {why.eyebrow}
            </p>
            <h2 className="mt-4 font-heading text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">
              {why.title}
            </h2>
            <blockquote className="mt-8">
              <p className="font-heading text-xl leading-snug text-white/90">“{why.quote}”</p>
              <footer className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-white/70">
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

          <ul className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-2">
            {why.points.map((point) => (
              <li
                key={point.title}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-center"
              >
                <h3 className="font-heading text-lg font-semibold tracking-[-0.01em]">
                  {point.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{point.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Clients */}
      <section id="clients" className="scroll-mt-20">
        <Container className="py-16 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
              {clients.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
              {clients.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground/75">{clients.lead}</p>
          </div>
          <div className="mt-8">
            <ClientsWall label={clients.altLabel} clients={clientTiles} />
          </div>
        </Container>
      </section>

      {/* About teaser */}
      <section className="border-y border-border bg-paper">
        <Container className="py-14 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
              {about.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
              {about.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-foreground/75">{about.lead}</p>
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
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 rounded-2xl border border-border bg-card p-8 text-center sm:p-12">
            <div>
              <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
                {cta.eyebrow}
              </p>
              <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
                {cta.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground/75">{cta.lead}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button asChild variant="brand" size="cta">
                <Link href={localePath(locale as Locale, "/contact")}>
                  {cta.button}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="brand-outline" size="cta">
                <a href={`mailto:${contactEmail}`}>
                  <Mail aria-hidden />
                  {contactEmail}
                </a>
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
