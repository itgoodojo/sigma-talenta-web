"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import lottie from "lottie-web";
import { ArrowRight, Home, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { CHAPTER_SLUGS } from "@/lib/chapters";
import animationData from "../../public/lottie/lost-page.json";

const COPY = {
  en: {
    eyebrow: "Error 404",
    title: "This page has moved on.",
    lead: "The page you were looking for is not here. It may have been renamed, or the link is out of date — the rest of the site is right where you left it.",
    home: "Back to home",
    contact: "Contact us",
    divisions: "Our brands",
    names: {
      professional: "Sigma Professional",
      manpower: "Sigma Manpower",
      hospitality: "Sigma Hospitality",
    },
  },
  id: {
    eyebrow: "Error 404",
    title: "Halaman ini tidak ada di sini.",
    lead: "Halaman yang Anda cari tidak ditemukan. Mungkin sudah dipindahkan atau tautannya sudah tidak berlaku — bagian lain situs masih ada di tempatnya.",
    home: "Kembali ke beranda",
    contact: "Hubungi kami",
    divisions: "Brand kami",
    names: {
      professional: "Sigma Professional",
      manpower: "Sigma Manpower",
      hospitality: "Sigma Hospitality",
    },
  },
} as const;

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Shared 404 view — works inside the locale layout and in the global 404. */
export function NotFoundView() {
  const pathname = usePathname() ?? "";
  const locale = pathname.split("/")[1] === "id" ? "id" : "en";
  const t = COPY[locale];
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );
  const lottieRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Next.js marks not-found documents with a prefix emoji in the tab title;
    // set the title once it has settled so the tab reads cleanly.
    const title =
      locale === "id"
        ? "Halaman tidak ditemukan — Sigma Talenta Group"
        : "Page not found — Sigma Talenta Group";
    const timer = window.setTimeout(() => {
      if (document.title !== title) document.title = title;
    }, 300);
    return () => window.clearTimeout(timer);
  }, [locale]);

  useEffect(() => {
    const container = lottieRef.current;
    if (!container) return;

    const animation = lottie.loadAnimation({
      container,
      renderer: "svg",
      loop: true,
      autoplay: !reducedMotion,
      animationData,
    });
    if (reducedMotion) animation.goToAndStop(0, true);

    return () => animation.destroy();
  }, [reducedMotion]);

  return (
    <section className="relative flex flex-1 items-center overflow-hidden bg-paper">
      <div aria-hidden className="hero-grid-light pointer-events-none absolute inset-0" />
      <Container className="relative py-14 sm:py-20">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <div
            ref={lottieRef}
            aria-hidden
            data-testid="not-found-lottie"
            className="aspect-[3/2] w-full max-w-[330px]"
          />

          <p className="mt-2 font-mono text-[0.7rem] font-medium uppercase tracking-[0.28em] text-brand-deep">
            {t.eyebrow}
          </p>
          <h1 className="mt-3 font-heading text-3xl font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
            {t.title}
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-foreground/75 sm:text-base">
            {t.lead}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="brand" size="cta">
              <Link href={`/${locale}`}>
                <Home aria-hidden />
                {t.home}
              </Link>
            </Button>
            <Button asChild variant="brand-outline" size="cta">
              <Link href={`/${locale}/contact`}>
                <Mail aria-hidden />
                {t.contact}
              </Link>
            </Button>
          </div>

          <div className="mt-9 w-full border-t border-border/70 pt-5">
            <p className="font-mono text-[0.65rem] font-medium uppercase tracking-[0.16em] text-foreground/75">
              {t.divisions}
            </p>
            <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
              {CHAPTER_SLUGS.map((slug) => (
                <li key={slug}>
                  <Link
                    href={`/${locale}/${slug}`}
                    className="inline-flex items-center gap-1 font-medium text-brand-deep transition-colors hover:text-ink"
                  >
                    {t.names[slug]}
                    <ArrowRight aria-hidden className="size-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
