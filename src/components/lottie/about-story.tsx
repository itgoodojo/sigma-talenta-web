"use client";

import { LottieFigure } from "@/components/lottie-figure";
import aboutStoryLight from "../../../public/lottie/about-story.json";
import aboutStoryDark from "../../../public/lottie/about-story-dark.json";

/**
 * About "Who we are" scene — three overlapping circles around a shared core.
 * Decorative; loops while visible and freezes on the static frame for
 * reduced motion.
 */
export function AboutStory() {
  return (
    <LottieFigure
      light={aboutStoryLight}
      dark={aboutStoryDark}
      playOn="visible"
      staticFrame={190}
      testId="about-story-lottie"
      className="mx-auto mb-3 aspect-[3/2] w-full max-w-[360px]"
    />
  );
}
