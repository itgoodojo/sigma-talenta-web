"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import type { AnimationItem } from "lottie-web";
import { cn } from "@/lib/utils";

type LottieData = object;

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Shared decorative Lottie stage for the public site.
 *
 * - `lottie-web` is imported dynamically inside the effect so it never lands
 *   in an initial page chunk; the SVG animation is destroyed on cleanup.
 * - Colours are written inline by Lottie, so callers pass a light and a dark
 *   animation JSON and the stage picks one from `resolvedTheme`.
 * - `prefers-reduced-motion` freezes the scene on `staticFrame`.
 * - The fixed aspect wrapper lives in `className` so nothing shifts on mount.
 */
export function LottieFigure({
  light,
  dark,
  className,
  playOn = "visible",
  loop = true,
  staticFrame = 0,
  testId,
}: {
  light: LottieData;
  dark: LottieData;
  className?: string;
  /** visible: loop while on screen · hover: hover/focus on desktop, once on touch · once: play once on screen */
  playOn?: "visible" | "hover" | "once";
  loop?: boolean;
  staticFrame?: number;
  testId?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let animation: AnimationItem | null = null;
    let observer: IntersectionObserver | null = null;
    const removers: Array<() => void> = [];

    const card =
      playOn === "hover"
        ? ((container.closest("a") ?? container) as HTMLElement)
        : container;

    void import("lottie-web").then((mod) => {
      if (cancelled) return;
      const lottie = mod.default;
      container.innerHTML = "";

      const hoverDevice = window.matchMedia("(hover: hover)").matches;
      const touchOnce = playOn === "hover" && !hoverDevice;
      const item = lottie.loadAnimation({
        container,
        renderer: "svg",
        loop: touchOnce ? false : loop,
        autoplay: false,
        animationData: isDark ? dark : light,
      });
      animation = item;

      if (reducedMotion) {
        item.goToAndStop(staticFrame, true);
        return;
      }

      if (typeof IntersectionObserver === "undefined") {
        item.play();
        return;
      }

      if (playOn === "visible") {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) item.play();
              else item.pause();
            }
          },
          { threshold: 0.15, rootMargin: "80px 0px" },
        );
        observer.observe(container);
        return;
      }

      if (playOn === "once") {
        let started = false;
        item.addEventListener("complete", () => {
          item.goToAndStop(staticFrame, true);
        });
        observer = new IntersectionObserver(
          (entries) => {
            if (started) return;
            if (entries.some((entry) => entry.isIntersecting)) {
              started = true;
              item.play();
            }
          },
          { threshold: 0.5 },
        );
        observer.observe(card);
        return;
      }

      // playOn === "hover"
      if (touchOnce) {
        let started = false;
        let completed = false;
        item.addEventListener("complete", () => {
          completed = true;
          item.goToAndStop(staticFrame, true);
        });
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                if (!started) {
                  started = true;
                  item.play();
                } else if (!completed) {
                  item.play();
                }
              } else {
                item.pause();
              }
            }
          },
          { threshold: 0.5 },
        );
        observer.observe(card);
        return;
      }

      let hovered = false;
      let visible = false;
      const sync = () => {
        if (hovered && visible) item.play();
        else item.pause();
      };
      const onPointerEnter = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        hovered = true;
        sync();
      };
      const onPointerLeave = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        hovered = false;
        sync();
      };
      const onFocusIn = () => {
        hovered = true;
        sync();
      };
      const onFocusOut = (event: FocusEvent) => {
        if (
          event.relatedTarget instanceof Node &&
          card.contains(event.relatedTarget)
        ) {
          return;
        }
        hovered = false;
        sync();
      };

      card.addEventListener("pointerenter", onPointerEnter);
      card.addEventListener("pointerleave", onPointerLeave);
      card.addEventListener("focusin", onFocusIn);
      card.addEventListener("focusout", onFocusOut);
      removers.push(() => {
        card.removeEventListener("pointerenter", onPointerEnter);
        card.removeEventListener("pointerleave", onPointerLeave);
        card.removeEventListener("focusin", onFocusIn);
        card.removeEventListener("focusout", onFocusOut);
      });

      observer = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          sync();
        },
        { threshold: 0.25 },
      );
      observer.observe(card);
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      removers.forEach((remove) => remove());
      animation?.destroy();
      container.innerHTML = "";
    };
  }, [light, dark, isDark, reducedMotion, playOn, loop, staticFrame]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid={testId}
      className={cn("pointer-events-none select-none", className)}
    />
  );
}
