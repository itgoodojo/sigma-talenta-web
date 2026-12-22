/** The three chapters of the group. Mirrors the `chapters` rows seeded for MAIN. */
export const CHAPTER_SLUGS = ["professional", "manpower", "hospitality"] as const;

export type ChapterSlug = (typeof CHAPTER_SLUGS)[number];

export type ChapterAccent = "brass" | "steel" | "terracotta";

export const CHAPTER_ACCENTS: Record<ChapterSlug, ChapterAccent> = {
  professional: "brass",
  manpower: "steel",
  hospitality: "terracotta",
};

export const CHAPTER_NAMES: Record<ChapterSlug, string> = {
  professional: "Sigma Talenta Professional",
  manpower: "Sigma Talenta Manpower",
  hospitality: "Sigma Talenta Hospitality",
};

export function isChapterSlug(value: string): value is ChapterSlug {
  return (CHAPTER_SLUGS as readonly string[]).includes(value);
}

export function chapterNumber(slug: ChapterSlug): string {
  return String(CHAPTER_SLUGS.indexOf(slug) + 1).padStart(2, "0");
}

export function chapterSubdomain(slug: ChapterSlug): string {
  return `https://${slug}.sigma-talenta.com`;
}

export interface ChapterLogo {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** Brand lockups per chapter (from public/brand/). */
export const CHAPTER_LOGOS: Record<ChapterSlug, ChapterLogo> = {
  professional: {
    src: "/brand/professional.webp",
    alt: "Sigma Talenta Professional",
    width: 520,
    height: 128,
  },
  manpower: {
    src: "/brand/manpower.png",
    alt: "Sigma Talenta Manpower Services",
    width: 500,
    height: 120,
  },
  hospitality: {
    src: "/brand/hospitality.svg",
    alt: "Sigma Talenta Hospitality Services",
    width: 500,
    height: 120,
  },
};

export function chapterLogo(slug: string): ChapterLogo {
  return isChapterSlug(slug) ? CHAPTER_LOGOS[slug] : CHAPTER_LOGOS.professional;
}
