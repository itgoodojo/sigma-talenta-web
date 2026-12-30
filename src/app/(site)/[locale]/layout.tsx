import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RootShell } from "@/components/layout/root-shell";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { JsonLd } from "@/components/json-ld";
import { getDictionary } from "@/i18n";
import { I18nProvider } from "@/i18n/provider";
import { isLocale, LOCALES } from "@/i18n/config";
import { buildRootMetadata } from "@/lib/seo";
import { organizationSchema, websiteSchema } from "@/lib/schema";
import { getSiteSettings } from "@/lib/site-settings";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildRootMetadata(locale, getDictionary(locale));
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const settings = await getSiteSettings();

  return (
    <RootShell lang={locale}>
      <ThemeProvider>
        <I18nProvider locale={locale} dict={dict}>
          <div className="site-theme flex min-h-full flex-1 flex-col bg-background text-foreground">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
            >
              {dict.a11y.skipToContent}
            </a>
            <SiteHeader />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            <SiteFooter locale={locale} settings={settings} />
            <JsonLd data={organizationSchema(locale, dict, settings)} />
            <JsonLd data={websiteSchema(locale, dict)} />
          </div>
        </I18nProvider>
      </ThemeProvider>
    </RootShell>
  );
}
