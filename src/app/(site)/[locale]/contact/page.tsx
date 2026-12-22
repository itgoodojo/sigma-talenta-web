import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/layout/container";
import { ContactForm } from "@/components/contact-form";
import { getDictionary } from "@/i18n";
import { isLocale, type Locale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/env";

const CONTACT_EMAIL = "solutions@sigma-talenta.com";
const CONTACT_PHONE_DISPLAY = "0817-7080-9009";
const CONTACT_PHONE_TEL = "+6281770809009";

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
    path: "/contact",
    title: dict.contact.title,
    description: dict.contact.lead,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const t = dict.contact;

  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative py-12 sm:py-16">
          <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
            {t.eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-navy sm:text-5xl">
            {t.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-foreground/70 sm:text-lg">
            {t.lead}
          </p>
        </Container>
      </section>

      <section>
        <Container className="grid gap-10 py-14 sm:py-16 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="min-w-0">
            <h2 className="font-heading text-xl font-semibold tracking-[-0.01em] text-navy">
              {t.infoTitle}
            </h2>
            <ul className="mt-5 space-y-5 border-t border-border pt-5 text-sm">
              <li className="flex items-start gap-3">
                <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-brass" />
                <div>
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/65">
                    {t.addressLabel}
                  </p>
                  <p className="mt-1 leading-relaxed text-foreground/80">
                    {dict.footer.address}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-brass" />
                <div className="min-w-0">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/65">
                    {t.emailLabel}
                  </p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="mt-1 inline-block break-all text-foreground/80 transition-colors hover:text-brass-deep"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-brass" />
                <div>
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/65">
                    {t.phoneLabel}
                  </p>
                  <a
                    href={`tel:${CONTACT_PHONE_TEL}`}
                    className="mt-1 inline-block text-foreground/80 transition-colors hover:text-brass-deep"
                  >
                    {CONTACT_PHONE_DISPLAY}
                  </a>
                </div>
              </li>
            </ul>
            <p className="mt-6 text-xs leading-relaxed text-foreground/60">{t.responseNote}</p>
          </div>

          <div className="min-w-0">
            <ContactForm sourceUrl={`${SITE_URL}/${locale}/contact`} />
          </div>
        </Container>
      </section>
    </>
  );
}
