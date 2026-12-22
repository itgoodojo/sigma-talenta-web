import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { localePath, type Locale } from "@/i18n/config";
import type { Chapter } from "@/lib/types";
import { chapterLogo, type ChapterAccent } from "@/lib/chapters";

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
      className="card-lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card"
    >
      <span aria-hidden className={cn("h-1 w-full", accent.bar)} />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-12 items-center rounded-lg border border-border bg-white px-2.5">
            <Image
              src={logo.src}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              loading="eager"
              className="h-8 w-auto object-contain"
            />
          </span>
          <ArrowUpRight
            aria-hidden
            className="size-4 text-foreground/40 transition-colors group-hover:text-brand-deep"
          />
        </div>

        <h3 className="mt-5 font-heading text-xl font-semibold leading-snug tracking-[-0.01em] text-ink">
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
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors group-hover:text-brand-deep">
            {openLabel}
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
