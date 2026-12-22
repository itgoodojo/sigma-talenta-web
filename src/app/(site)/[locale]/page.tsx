import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/i18n";
import { isLocale, localePath, type Locale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { CHAPTER_SLUGS, chapterNumber, chapterSubdomain, CHAPTER_NAMES } from "@/lib/chapters";
import { notFound } from "next/navigation";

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

const CHAPTER_LINKS = CHAPTER_SLUGS.map((slug) => ({
  slug,
  number: chapterNumber(slug),
  name: CHAPTER_NAMES[slug],
  subdomain: chapterSubdomain(slug),
}));

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);

  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div>
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
              {dict.home.eyebrow}
            </p>
            <h1 className="mt-5 font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-navy sm:text-5xl lg:text-6xl">
              {dict.home.titleLead}
              <span className="block text-brass-deep">{dict.home.titleAccent}</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-foreground/70 sm:text-lg">
              {dict.home.lead}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild variant="brass" size="cta">
                <Link href="#chapters">
                  {dict.home.chaptersLabel}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="brass-outline" size="cta">
                <Link href={localePath(locale as Locale, "/contact")}>
                  {dict.nav.contactCta}
                </Link>
              </Button>
            </div>
          </div>
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-foreground/45">
            {dict.home.placeholderNote}
          </p>
        </Container>
      </section>

      <section id="chapters" className="scroll-mt-20">
        <Container className="py-16 sm:py-20">
          <div className="flex items-end justify-between gap-6 border-b border-border pb-6">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.01em] text-navy sm:text-3xl">
              {dict.home.chaptersLabel}
            </h2>
            <span className="font-mono text-xs text-foreground/45">01 — 03</span>
          </div>

          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {CHAPTER_LINKS.map((chapter) => (
              <li key={chapter.slug}>
                <Link
                  href={localePath(locale as Locale, `/${chapter.slug}`)}
                  className="card-lift group flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-brass-deep">{chapter.number}</span>
                      <ArrowUpRight
                        aria-hidden
                        className="size-4 text-foreground/35 transition-colors group-hover:text-brass"
                      />
                    </div>
                    <h3 className="mt-6 font-heading text-xl font-semibold tracking-[-0.01em] text-navy">
                      {chapter.name}
                    </h3>
                    <p className="mt-2 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-foreground/45">
                      {chapter.subdomain.replace("https://", "")}
                    </p>
                  </div>
                  <span className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-brass-deep">
                    {dict.home.viewChapter}
                    <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
