import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Mail } from "lucide-react";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/json-ld";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/i18n";
import { isLocale, localePath, type Locale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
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
      <JsonLd
        data={breadcrumbSchema(locale, [
          { name: dict.nav.home, path: "/" },
          { name: dict.nav.about, path: "/about" },
        ])}
      />
      {/* Header — centered */}
      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative py-12 text-center sm:py-16">
          <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
            {eyebrow}
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
            {title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-foreground/75 sm:text-lg">
            {lead}
          </p>
        </Container>
      </section>

      {/* Story — centered */}
      <section>
        <Container className="py-14 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
              {story.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
              {story.title}
            </h2>
            <div className="mt-6 space-y-4">
              {story.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-base leading-relaxed text-foreground/75">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Values — centered cards */}
      <section className="border-y border-border bg-paper">
        <Container className="py-14 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
              {values.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
              {values.title}
            </h2>
          </div>
          <ul className="mx-auto mt-8 grid max-w-4xl gap-4 sm:grid-cols-2">
            {values.points.map((point) => (
              <li
                key={point.title}
                className="rounded-2xl border border-border bg-card p-6 text-center"
              >
                <h3 className="font-heading text-lg font-semibold tracking-[-0.01em] text-ink">
                  {point.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/75">{point.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Team — centered */}
      <section>
        <Container className="py-14 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
              {team.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">
              {team.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground/75">{team.lead}</p>
          </div>

          <ul className="mx-auto mt-8 grid max-w-4xl gap-6 sm:grid-cols-3">
            {TEAM.map((member) => (
              <li key={member.name} className="text-center">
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
                <h3 className="mt-4 font-heading text-lg font-semibold leading-snug tracking-[-0.01em] text-ink">
                  {member.name}
                </h3>
                <p className="mt-1 text-sm text-foreground/75">{member.role[locale]}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Closing CTA — centered */}
      <section className="relative overflow-hidden bg-deep text-white">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
        <Container className="relative py-14 sm:py-16">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
            <div>
              <h2 className="font-heading text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">
                {cta.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">{cta.lead}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button asChild variant="brand" size="cta">
                <Link href={localePath(locale, "/contact")}>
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
