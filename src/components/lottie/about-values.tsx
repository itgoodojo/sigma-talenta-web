"use client";

import { LottieFigure } from "@/components/lottie-figure";
import aboutValuesLight from "../../../public/lottie/about-values.json";
import aboutValuesDark from "../../../public/lottie/about-values-dark.json";

/**
 * About "What we stand for" scene — four value nodes connected to a centre.
 * Decorative; loops while visible and freezes on the static frame for
 * reduced motion.
 */
export function AboutValues() {
  return (
    <LottieFigure
      light={aboutValuesLight}
      dark={aboutValuesDark}
      playOn="visible"
      staticFrame={200}
      testId="about-values-lottie"
      className="mx-auto mb-3 aspect-[3/2] w-full max-w-[360px]"
    />
  );
}
