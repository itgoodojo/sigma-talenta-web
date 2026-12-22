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
