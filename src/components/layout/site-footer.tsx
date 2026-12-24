import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { CHAPTER_SLUGS } from "@/lib/chapters";
import { SloganLine } from "@/components/layout/slogan";

const CONTACT_EMAIL = "solutions@sigma-talenta.com";
const CONTACT_PHONE_DISPLAY = "0817-7080-9009";
const CONTACT_PHONE_TEL = "+628****9009";

export function SiteFooter({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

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
            <a href={`mailto:${CONTACT_EMAIL}`}>{dict.footer.emailUs}</a>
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
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-2 text-foreground/75 transition-colors hover:text-brand-deep"
              >
                <Mail aria-hidden className="size-4 shrink-0 text-brand" />
                {CONTACT_EMAIL}
              </a>
            </li>
            <li>
              <a
                href={`tel:${CONTACT_PHONE_TEL}`}
                className="inline-flex items-center gap-2 text-foreground/75 transition-colors hover:text-brand-deep"
              >
                <Phone aria-hidden className="size-4 shrink-0 text-brand" />
                {CONTACT_PHONE_DISPLAY}
              </a>
            </li>
            <li className="flex items-start gap-2 text-foreground/75">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
              <span>{dict.footer.address}</span>
            </li>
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
