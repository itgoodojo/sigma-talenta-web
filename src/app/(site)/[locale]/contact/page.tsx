import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/json-ld";
import { ContactForm } from "@/components/contact-form";
import { getDictionary } from "@/i18n";
import { isLocale, type Locale } from "@/i18n/config";
import { getPublicList } from "@/lib/api";
import type { ContactLeadType, ContactUtm } from "@/lib/lead-types";
import { getSiteSettings, siteAddress } from "@/lib/site-settings";
import { buildLocalizedMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { SITE_URL } from "@/lib/env";
import { SloganLine } from "@/components/layout/slogan";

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
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const t = dict.contact;
  const sp = await searchParams;

  const utm: ContactUtm = {};
  for (const key of ["source", "medium", "campaign", "content", "term"] as const) {
    const value = sp[`utm_${key}`];
    if (typeof value === "string" && value.trim() !== "") utm[key] = value.trim();
  }

  let leadTypes: ContactLeadType[] = [];
  try {
    const { items } = await getPublicList<ContactLeadType>("/lead-types", {
      tags: ["lead-types"],
    });
    if (items.length > 0) {
      leadTypes = items.map((type) => ({
        id: type.id,
        code: type.code,
        name: type.name,
        description: type.description,
        fieldSchema: type.fieldSchema,
      }));
    }
  } catch {
    // Public API unavailable: ContactForm falls back to GENERAL_CONTACT.
    leadTypes = [];
  }

  const settings = await getSiteSettings();
  const contactEmail = settings.contactEmail;
  const contactPhoneDisplay = settings.contactPhone;
  const contactPhoneTel = settings.contactPhoneTel;
  const contactAddress = siteAddress(settings, locale);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema(locale, [
          { name: dict.nav.home, path: "/" },
          { name: dict.nav.contact, path: "/contact" },
        ])}
      />
      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
        <Container className="relative py-12 text-center sm:py-16">
          <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
            {t.eyebrow}
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
            {t.title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-foreground/75 sm:text-lg">
            {t.lead}
          </p>
          <SloganLine variant="compact" className="mt-5" />
        </Container>
      </section>

      <section>
        <Container className="py-14 sm:py-16">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-center font-heading text-xl font-semibold tracking-[-0.01em] text-ink">
              {t.infoTitle}
            </h2>
            <ul className="mt-6 grid gap-4 text-center sm:grid-cols-3">
              <li className="flex flex-col items-center rounded-2xl border border-border bg-card p-5">
                <span className="grid size-9 place-items-center rounded-full bg-accent text-brand-deep">
                  <MapPin aria-hidden className="size-4" />
                </span>
                <p className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/75">
                  {t.addressLabel}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/85">
                  {contactAddress}
                </p>
              </li>
              <li className="flex flex-col items-center rounded-2xl border border-border bg-card p-5">
                <span className="grid size-9 place-items-center rounded-full bg-accent text-brand-deep">
                  <Mail aria-hidden className="size-4" />
                </span>
                <p className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/75">
                  {t.emailLabel}
                </p>
                <a
                  href={`mailto:${contactEmail}`}
                  className="mt-1.5 break-all text-sm text-foreground/85 transition-colors hover:text-brand-deep"
                >
                  {contactEmail}
                </a>
              </li>
              <li className="flex flex-col items-center rounded-2xl border border-border bg-card p-5">
                <span className="grid size-9 place-items-center rounded-full bg-accent text-brand-deep">
                  <Phone aria-hidden className="size-4" />
                </span>
                <p className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-foreground/75">
                  {t.phoneLabel}
                </p>
                <a
                  href={`tel:${contactPhoneTel}`}
                  className="mt-1.5 text-sm text-foreground/85 transition-colors hover:text-brand-deep"
                >
                  {contactPhoneDisplay}
                </a>
              </li>
            </ul>
            <p className="mt-5 text-center text-xs leading-relaxed text-foreground/75">
              {t.responseNote}
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-2xl">
            <ContactForm
              sourceUrl={`${SITE_URL}/${locale}/contact`}
              leadTypes={leadTypes}
              utm={utm}
            />
          </div>
        </Container>
      </section>
    </>
  );
}
