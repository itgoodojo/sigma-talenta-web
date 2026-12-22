import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/i18n";
import { isLocale, localePath } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import {
  CHAPTER_NAMES,
  CHAPTER_SLUGS,
  chapterNumber,
  chapterSubdomain,
  isChapterSlug,
} from "@/lib/chapters";

export function generateStaticParams() {
  return CHAPTER_SLUGS.map((chapter) => ({ chapter }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; chapter: string }>;
}): Promise<Metadata> {
  const { locale, chapter } = await params;
  if (!isLocale(locale) || !isChapterSlug(chapter)) return {};
  const dict = getDictionary(locale);
  return buildLocalizedMetadata({
    locale,
    path: `/${chapter}`,
    title: CHAPTER_NAMES[chapter],
    description: `${CHAPTER_NAMES[chapter]} — ${dict.meta.description}`,
  });
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ locale: string; chapter: string }>;
}) {
  const { locale, chapter } = await params;
  if (!isLocale(locale) || !isChapterSlug(chapter)) notFound();
  const dict = getDictionary(locale);

  return (
    <Container className="py-16 sm:py-24">
      <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
        {dict.chapter.eyebrow} {chapterNumber(chapter)} / {String(CHAPTER_SLUGS.length).padStart(2, "0")}
      </p>
      <h1 className="mt-5 max-w-3xl font-heading text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-navy sm:text-5xl">
        {CHAPTER_NAMES[chapter]}
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/70">
        {dict.chapter.placeholderLead}
      </p>
      <p className="mt-6 font-mono text-xs text-foreground/45">
        {chapterSubdomain(chapter).replace("https://", "")}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild variant="brass" size="cta">
          <a href={chapterSubdomain(chapter)}>
            {dict.chapter.visitSite}
            <ArrowUpRight aria-hidden />
          </a>
        </Button>
        <Button asChild variant="brass-outline" size="cta">
          <Link href={localePath(locale, "/")}>
            <ArrowLeft aria-hidden />
            {dict.chapter.backHome}
          </Link>
        </Button>
      </div>
    </Container>
  );
}
