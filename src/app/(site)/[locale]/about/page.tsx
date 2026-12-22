import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Mail } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/i18n";
import { isLocale, localePath, type Locale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { TEAM } from "@/content/team";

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
    path: "/about",
    title: dict.about.title,
    description: dict.about.lead,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const { eyebrow, title, lead, story, values, team, cta } = dict.about;

  return (
    <>
      {/* Header */}
      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative py-12 sm:py-16">
          <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
            {eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-navy sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-foreground/70 sm:text-lg">
            {lead}
          </p>
        </Container>
      </section>

      {/* Story */}
      <section>
        <Container className="grid gap-6 py-14 sm:py-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div className="min-w-0">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
              {story.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-navy sm:text-3xl">
              {story.title}
            </h2>
          </div>
          <div className="min-w-0 space-y-4">
            {story.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-base leading-relaxed text-foreground/75">
                {paragraph}
              </p>
            ))}
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="border-y border-border bg-paper">
        <Container className="py-14 sm:py-16">
          <div className="max-w-2xl">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
              {values.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-navy sm:text-3xl">
              {values.title}
            </h2>
          </div>
          <ol className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {values.points.map((point, index) => (
              <li key={point.title} className="border-t border-border pt-5">
                <span className="font-mono text-xs font-medium text-brass-deep">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-heading text-lg font-semibold tracking-[-0.01em] text-navy">
                  {point.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/70">{point.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Team */}
      <section>
        <Container className="py-14 sm:py-16">
          <div className="max-w-2xl">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
              {team.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-navy sm:text-3xl">
              {team.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground/70">{team.lead}</p>
          </div>

          <ul className="mt-8 grid gap-6 sm:grid-cols-3">
            {TEAM.map((member) => (
              <li key={member.name}>
                <div className="overflow-hidden rounded-2xl border border-border bg-paper">
                  <Image
                    src={member.photo}
                    alt={member.name}
                    width={720}
                    height={900}
                    sizes="(min-width: 640px) 33vw, 100vw"
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
                <h3 className="mt-4 font-heading text-lg font-semibold leading-snug tracking-[-0.01em] text-navy">
                  {member.name}
                </h3>
                <p className="mt-1 text-sm text-foreground/65">{member.role[locale]}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Closing CTA */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
        <Container className="relative flex flex-col gap-6 py-14 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="font-heading text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">
              {cta.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">{cta.lead}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="brass" size="cta">
              <Link href={localePath(locale, "/contact")}>
                {cta.button}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="brass-outline" size="cta">
              <a href={`mailto:${CONTACT_EMAIL}`}>
                <Mail aria-hidden />
                {CONTACT_EMAIL}
              </a>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
