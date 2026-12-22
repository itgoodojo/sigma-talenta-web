import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/json-ld";
import { getDictionary } from "@/i18n";
import { isLocale, type Locale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { PRIVACY } from "@/content/privacy";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const doc = PRIVACY[locale];
  return buildLocalizedMetadata({
    locale,
    path: "/privacy-policy",
    title: doc.title,
    description: doc.intro,
  });
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const doc = PRIVACY[locale];

  return (
    <>
      <JsonLd
        data={breadcrumbSchema(locale, [
          { name: dict.nav.home, path: "/" },
          { name: doc.title, path: "/privacy-policy" },
        ])}
      />
      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative py-12 sm:py-16">
          <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
            {dict.legal.eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
            {doc.title}
          </h1>
          <p className="mt-4 font-mono text-xs text-foreground/75">
            {doc.updatedLabel}: {doc.updated}
          </p>
        </Container>
      </section>

      <section>
        <Container className="py-12 sm:py-16">
          <div className="max-w-3xl">
            <p className="text-base leading-relaxed text-foreground/75">{doc.intro}</p>

            <div className="mt-10 space-y-9">
              {doc.sections.map((section, index) => (
                <section key={section.heading} className="border-t border-border pt-6">
                  <h2 className="font-heading text-xl font-semibold tracking-[-0.01em] text-ink">
                    <span className="mr-3 font-mono text-xs font-medium text-brand-deep">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {section.heading}
                  </h2>
                  <div className="mt-3 space-y-3">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="text-sm leading-relaxed text-foreground/75">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
