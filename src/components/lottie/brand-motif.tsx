"use client";

import { LottieFigure } from "@/components/lottie-figure";
import {
  isChapterSlug,
  type ChapterSlug,
} from "@/lib/chapters";
import professionalLight from "../../../public/lottie/brand-professional.json";
import professionalDark from "../../../public/lottie/brand-professional-dark.json";
import manpowerLight from "../../../public/lottie/brand-manpower.json";
import manpowerDark from "../../../public/lottie/brand-manpower-dark.json";
import hospitalityLight from "../../../public/lottie/brand-hospitality.json";
import hospitalityDark from "../../../public/lottie/brand-hospitality-dark.json";

const SCENES: Record<
  ChapterSlug,
  { light: object; dark: object; staticFrame: number }
> = {
  professional: {
    light: professionalLight,
    dark: professionalDark,
    staticFrame: 170,
  },
  manpower: {
    light: manpowerLight,
    dark: manpowerDark,
    staticFrame: 150,
  },
  hospitality: {
    light: hospitalityLight,
    dark: hospitalityDark,
    staticFrame: 200,
  },
};

/**
 * Per-brand micro Lottie motif rendered inside the home brand cards.
 * Loops continuously while the card is on screen (paused offscreen) and
 * freezes on the fully drawn frame when reduced motion is requested.
 */
export function BrandMotif({ slug }: { slug: string }) {
  const key: ChapterSlug = isChapterSlug(slug) ? slug : "professional";
  const scene = SCENES[key];

  return (
    <LottieFigure
      light={scene.light}
      dark={scene.dark}
      playOn="visible"
      staticFrame={scene.staticFrame}
      testId={`brand-motif-${key}`}
      className="h-full w-full"
    />
  );
}
