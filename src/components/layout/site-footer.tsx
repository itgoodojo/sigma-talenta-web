import Link from "next/link";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { CHAPTER_SLUGS } from "@/lib/chapters";
import { SloganLine } from "@/components/layout/slogan";
import {
  resolveSiteSettings,
  siteAddress,
  type ResolvedSiteSettings,
} from "@/lib/site-settings";

export function SiteFooter({
  locale,
  settings = resolveSiteSettings(null),
}: {
  locale: Locale;
  settings?: ResolvedSiteSettings;
}) {
  const dict = getDictionary(locale);
  const contactEmail = settings.contactEmail;
  const phoneDisplay = settings.contactPhone;
  const phoneTel = settings.contactPhoneTel;
  const address = siteAddress(settings, locale);

  return (
    <footer className="mt-auto border-t border-border bg-background text-foreground">
      <div className="h-[3px] w-full bg-gradient-to-r from-brand via-brand/40 to-transparent" />
      <Container className="grid gap-10 py-12 sm:grid-cols-2 sm:py-14 lg:grid-cols-[1.4fr_0.8fr_0.7fr_1.1fr]">
        <div className="max-w-sm">
          <Link
            href={localePath(locale, "/")}
            aria-label={dict.nav.logoAria}
            className="inline-block rounded-lg"
          >
            <Wordmark className="h-12 sm:h-14" />
          </Link>
          <SloganLine variant="compact" className="mt-3" />
          <p className="mt-3 text-sm leading-relaxed text-foreground/75">
            {dict.footer.description}
          </p>
          <Button asChild variant="brand" size="cta" className="mt-6 h-10 px-5 text-[0.8rem]">
            <a href={`mailto:${contactEmail}`}>{dict.footer.emailUs}</a>
          </Button>
        </div>

        <nav aria-label={dict.footer.chaptersTitle}>
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/75">
            {dict.footer.chaptersTitle}
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            {CHAPTER_SLUGS.map((slug) => (
              <li key={slug}>
                <Link
                  href={localePath(locale, `/${slug}`)}
                  className="text-foreground/75 transition-colors hover:text-brand-deep"
                >
                  {dict.nav[slug]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={dict.footer.companyTitle}>
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/75">
            {dict.footer.companyTitle}
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <Link
                href={localePath(locale, "/about")}
                className="text-foreground/75 transition-colors hover:text-brand-deep"
              >
                {dict.nav.about}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, "/blog")}
                className="text-foreground/75 transition-colors hover:text-brand-deep"
              >
                {dict.nav.blog}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, "/contact")}
                className="text-foreground/75 transition-colors hover:text-brand-deep"
              >
                {dict.nav.contact}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, "/privacy-policy")}
                className="text-foreground/75 transition-colors hover:text-brand-deep"
              >
                {dict.footer.privacy}
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/75">
            {dict.footer.contactTitle}
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-2 text-foreground/75 transition-colors hover:text-brand-deep"
              >
                <Mail aria-hidden className="size-4 shrink-0 text-brand" />
                {contactEmail}
              </a>
            </li>
            <li>
              <a
                href={`tel:${phoneTel}`}
                className="inline-flex items-center gap-2 text-foreground/75 transition-colors hover:text-brand-deep"
              >
                <Phone aria-hidden className="size-4 shrink-0 text-brand" />
                {phoneDisplay}
              </a>
            </li>
            <li className="flex items-start gap-2 text-foreground/75">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
              <span>{address}</span>
            </li>
            {settings.socialLinks.map((link) => (
              <li key={`${link.label}-${link.url}`}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-foreground/75 transition-colors hover:text-brand-deep"
                >
                  <Globe aria-hidden className="size-4 shrink-0 text-brand" />
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-border">
        <Container className="flex flex-col gap-2 py-5 text-xs text-foreground/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Sigma Talenta Group. {dict.footer.rights}
          </p>
          <Link
            href={localePath(locale, "/privacy-policy")}
            className="transition-colors hover:text-brand-deep"
          >
            {dict.footer.privacy}
          </Link>
        </Container>
      </div>
    </footer>
  );
}
