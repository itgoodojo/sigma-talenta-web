import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { localePath, type Locale } from "@/i18n/config";
import type { Chapter } from "@/lib/types";
import type { ChapterAccent } from "@/lib/chapters";

const ACCENT_STYLES: Record<ChapterAccent, { text: string; bar: string; dot: string }> = {
  brass: { text: "text-brass-deep", bar: "bg-brass", dot: "bg-brass" },
  steel: { text: "text-steel", bar: "bg-steel", dot: "bg-steel" },
  terracotta: { text: "text-terracotta", bar: "bg-terracotta", dot: "bg-terracotta" },
};

export function accentStyles(accent: string | null | undefined) {
  return ACCENT_STYLES[(accent as ChapterAccent) ?? "brass"] ?? ACCENT_STYLES.brass;
}

/** One chapter as a structured card: number, name, tagline, highlights, link. */
export function ChapterCard({
  chapter,
  number,
  locale,
  openLabel,
}: {
  chapter: Chapter;
  number: string;
  locale: Locale;
  openLabel: string;
}) {
  const accent = accentStyles(chapter.accent);
  const highlights = (chapter.highlights ?? []).slice(0, 3);

  return (
    <Link
      href={localePath(locale, `/${chapter.slug}`)}
      className="card-lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card"
    >
      <span aria-hidden className={cn("h-1 w-full", accent.bar)} />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between">
          <span className={cn("font-mono text-xs font-medium", accent.text)}>{number}</span>
          <ArrowUpRight
            aria-hidden
            className="size-4 text-foreground/35 transition-colors group-hover:text-foreground/70"
          />
        </div>

        <h3 className="mt-5 font-heading text-xl font-semibold leading-snug tracking-[-0.01em] text-navy">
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
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-foreground/65">
              {chapter.subdomainUrl.replace(/^https?:\/\//, "")}
            </p>
          ) : null}
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors group-hover:text-brass-deep">
            {openLabel}
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
