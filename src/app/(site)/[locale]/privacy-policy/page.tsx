import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";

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
    path: "/privacy-policy",
    title: dict.legal.title,
    description: dict.legal.lead,
  });
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <Container className="py-16 sm:py-24">
      <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
        {dict.legal.eyebrow}
      </p>
      <h1 className="mt-5 max-w-3xl font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-navy sm:text-5xl">
        {dict.legal.title}
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/70">
        {dict.legal.lead}
      </p>
    </Container>
  );
}
