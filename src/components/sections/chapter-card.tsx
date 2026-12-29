import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { localePath, type Locale } from "@/i18n/config";
import type { Chapter } from "@/lib/types";
import { chapterLogo, type ChapterAccent } from "@/lib/chapters";
import { BrandMotif } from "@/components/lottie/brand-motif";

/**
 * The CMS stores the accent as one of three keys (kept for compatibility);
 * on the portal each key maps to its division's own brand colors:
 *   brass      → Professional  (gold; deep text shade + vivid bar)
 *   steel      → Manpower      (terracotta)
 *   terracotta → Hospitality   (teal)
 */
export const ACCENT_STYLES: Record<
  ChapterAccent,
  { text: string; bar: string; dot: string; soft: string }
> = {
  brass: {
    text: "text-ch-professional",
    bar: "bg-[linear-gradient(90deg,var(--ch-professional),var(--ch-professional-2))]",
    dot: "bg-ch-professional-2",
    soft: "bg-ch-professional/10",
  },
  steel: {
    text: "text-ch-manpower",
    bar: "bg-[linear-gradient(90deg,var(--ch-manpower),var(--ch-manpower-2))]",
    dot: "bg-ch-manpower",
    soft: "bg-ch-manpower/10",
  },
  terracotta: {
    text: "text-ch-hospitality",
    bar: "bg-[linear-gradient(90deg,var(--ch-hospitality),var(--ch-hospitality-2))]",
    dot: "bg-ch-hospitality",
    soft: "bg-ch-hospitality/10",
  },
};

export function accentStyles(accent: string | null | undefined) {
  return ACCENT_STYLES[(accent as ChapterAccent) ?? "brass"] ?? ACCENT_STYLES.brass;
}

/** One division as a card: logo, name, tagline, highlights, link. */
export function ChapterCard({
  chapter,
  locale,
  openLabel,
}: {
  chapter: Chapter;
  locale: Locale;
  openLabel: string;
}) {
  const accent = accentStyles(chapter.accent);
  const highlights = (chapter.highlights ?? []).slice(0, 3);
  const logo = chapterLogo(chapter.slug);

  return (
    <Link
      href={localePath(locale, `/${chapter.slug}`)}
      className="card-lift group relative flex h-full flex-col overflow-hidden rounded-2xl border border-group-blue/15 bg-card hover:border-group-blue/40"
    >
      <span aria-hidden className={cn("h-1 w-full", accent.bar)} />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(120%_100%_at_50%_0%,var(--group-blue),transparent_70%)] opacity-[0.10] transition-opacity duration-500 group-hover:opacity-[0.16]"
      />
      <span
        aria-hidden
        className={cn("pointer-events-none absolute -right-12 -top-12 size-36 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-20", accent.dot)}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -right-6 -top-6 flex h-36 items-center opacity-[0.10] transition-all duration-500 group-hover:scale-[1.04] group-hover:opacity-[0.16] sm:h-40 dark:opacity-[0.16] dark:group-hover:opacity-[0.22]"
      >
        <Image
          src={logo.emblem.src}
          alt=""
          width={logo.emblem.width}
          height={logo.emblem.height}
          loading="eager"
          className="h-full w-auto object-contain dark:hidden"
        />
        <Image
          src={logo.emblem.darkSrc}
          alt=""
          width={logo.emblem.width}
          height={logo.emblem.height}
          loading="eager"
          className="hidden h-full w-auto object-contain dark:block"
        />
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-4 -right-4 h-36 aspect-[3/2] opacity-[0.28] transition-opacity duration-500 group-hover:opacity-[0.34] dark:opacity-[0.30] dark:group-hover:opacity-[0.36]"
      >
        <BrandMotif slug={chapter.slug} />
      </span>
      <div className="relative flex flex-1 flex-col p-6">
        <ArrowUpRight
          aria-hidden
          className="absolute right-6 top-6 size-4 text-foreground/40 transition-colors group-hover:text-group-blue"
        />
        <h3 className="pr-8 font-heading text-xl leading-snug font-semibold tracking-[-0.01em] text-ink">
          {chapter.name}
        </h3>
        {chapter.tagline ? (
          <p className="mt-2 text-sm leading-relaxed text-foreground/70">{chapter.tagline}</p>
        ) : null}

        {highlights.length > 0 ? (
          <ul className="mt-5 space-y-2.5">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm leading-snug text-foreground/80">
                <span aria-hidden className={cn("mt-[0.45rem] size-1.5 shrink-0 rounded-full", accent.dot)} />
                {item}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto pt-7">
          {chapter.subdomainUrl ? (
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-foreground/75">
              {chapter.subdomainUrl.replace(/^https?:\/\//, "")}
            </p>
          ) : null}
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-group-blue transition-opacity group-hover:opacity-80">
            {openLabel} {chapter.name}
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
