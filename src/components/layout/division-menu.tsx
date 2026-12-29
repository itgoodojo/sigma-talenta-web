"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { localePath, stripLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import {
  CHAPTER_LOGOS,
  CHAPTER_NAMES,
  CHAPTER_SLUGS,
  type ChapterSlug,
} from "@/lib/chapters";

const ACCENT: Record<
  ChapterSlug,
  { text: string; bar: string; glow: string; border: string }
> = {
  professional: {
    text: "text-ch-professional",
    bar: "bg-[linear-gradient(90deg,var(--ch-professional),var(--ch-professional-2))]",
    glow: "bg-ch-professional-2",
    border:
      "hover:border-ch-professional-2/60 focus-visible:border-ch-professional-2/60",
  },
  manpower: {
    text: "text-ch-manpower",
    bar: "bg-[linear-gradient(90deg,var(--ch-manpower),var(--ch-manpower-2))]",
    glow: "bg-ch-manpower-2",
    border:
      "hover:border-ch-manpower-2/60 focus-visible:border-ch-manpower-2/60",
  },
  hospitality: {
    text: "text-ch-hospitality",
    bar: "bg-[linear-gradient(90deg,var(--ch-hospitality),var(--ch-hospitality-2))]",
    glow: "bg-ch-hospitality-2",
    border:
      "hover:border-ch-hospitality-2/60 focus-visible:border-ch-hospitality-2/60",
  },
};

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/**
 * Desktop nav entry ("Explore" / "Jelajahi"). Hover or click morphs the trigger
 * pill and unfolds a glass panel with the three division cards side by side.
 * While open, the trigger label rolls through the division names and snaps to
 * the hovered card; it returns to "Explore" when the panel closes.
 */
export function DivisionMenu({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const pathname = usePathname();
  const menu = dict.nav.chaptersMenu;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const [hovered, setHovered] = useState<ChapterSlug | null>(null);
  const reducedMotion = useReducedMotion();

  const path = stripLocale(pathname);
  const isActive = CHAPTER_SLUGS.some(
    (slug) => path === `/${slug}` || path.startsWith(`/${slug}/`),
  );

  // Close when the route changes (adjust state during render).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (open) setOpen(false);
  }

  function clearCloseTimer() {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function openNow() {
    clearCloseTimer();
    setOpen(true);
  }

  function scheduleClose() {
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      setOpen(false);
      setTick(0);
      setHovered(null);
    }, 160);
  }

  useEffect(() => {
    return () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setTick(0);
        setHovered(null);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        rootRef.current &&
        event.target instanceof Node &&
        !rootRef.current.contains(event.target)
      ) {
        setOpen(false);
        setTick(0);
        setHovered(null);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [open]);

  // Roll the trigger label through the division names while the panel is open.
  useEffect(() => {
    if (!open || reducedMotion) return;
    const id = window.setInterval(() => {
      setTick((value) => (value + 1) % CHAPTER_SLUGS.length);
    }, 1600);
    return () => window.clearInterval(id);
  }, [open, reducedMotion]);

  const labels = [
    dict.nav.explore,
    ...CHAPTER_SLUGS.map((slug) => dict.nav[slug]),
  ];
  const activeLabel = open
    ? hovered
      ? 1 + CHAPTER_SLUGS.indexOf(hovered)
      : 1 + (tick % CHAPTER_SLUGS.length)
    : 0;

  return (
    <div
      ref={rootRef}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") openNow();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") scheduleClose();
      }}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(event.relatedTarget as Node | null)
        ) {
          setOpen(false);
          setTick(0);
          setHovered(null);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="division-menu-panel"
        onClick={() => {
          clearCloseTimer();
          setTick(0);
          setHovered(null);
          setOpen((value) => !value);
        }}
        className={cn(
          "group relative inline-flex items-center justify-center rounded-full border px-8 py-2 text-sm font-medium outline-none transition-all duration-300 ease-out after:absolute after:inset-x-0 after:-inset-y-[3px] after:content-[''] focus-visible:ring-2 focus-visible:ring-ring/50",
          open || isActive
            ? "border-group-blue/25 bg-background/85 text-foreground shadow-[0_10px_30px_-16px_rgba(0,40,129,0.45),inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-xl dark:shadow-[0_10px_30px_-16px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)]"
            : "border-transparent text-muted-foreground hover:border-group-blue/20 hover:bg-group-blue/[0.05] hover:text-foreground",
        )}
      >
        <span className="sr-only">{dict.nav.explore}</span>
        <span
          aria-hidden
          className="relative inline-flex h-[1.35em] items-center overflow-hidden"
        >
          <span className="grid">
            {labels.map((label, index) => {
              const offset = index - activeLabel;
              const isCurrent = offset === 0;
              const division = index > 0 ? CHAPTER_SLUGS[index - 1] : undefined;
              return (
                <span
                  key={label}
                  className={cn(
                    "col-start-1 row-start-1 flex w-full items-center justify-center gap-1.5 leading-[1.35] whitespace-nowrap transition-all duration-300 ease-out",
                    isCurrent
                      ? "translate-y-0 opacity-100 blur-0"
                      : offset > 0
                        ? "translate-y-full opacity-0 blur-[2px]"
                        : "-translate-y-full opacity-0 blur-[2px]",
                    division ? ACCENT[division].text : "text-current",
                  )}
                >
                  {division ? (
                    <span
                      aria-hidden
                      className={cn(
                        "size-1.5 rounded-full",
                        division === "professional"
                          ? "bg-ch-professional-2"
                          : division === "manpower"
                            ? "bg-ch-manpower-2"
                            : "bg-ch-hospitality-2",
                      )}
                    />
                  ) : null}
                  {label}
                </span>
              );
            })}
          </span>
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            "absolute right-3 top-1/2 size-3.5 -translate-y-1/2 transition-transform duration-300",
            open && "rotate-180",
          )}
        />
      </button>

      <div
        id="division-menu-panel"
        role="group"
        aria-label={menu.eyebrow}
        inert={!open}
        className={cn(
          "absolute left-1/2 top-full z-50 mt-3 w-[min(48rem,calc(100vw-2rem))] -translate-x-1/2 origin-top",
          "rounded-[1.75rem] border border-white/60 bg-background/85 p-3",
          "shadow-[0_36px_90px_-38px_rgba(0,40,129,0.5),inset_0_1px_0_rgba(255,255,255,0.65)]",
          "backdrop-blur-2xl backdrop-saturate-150",
          "dark:border-white/10 dark:bg-card/85 dark:shadow-[0_36px_90px_-38px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)]",
          "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open
            ? "visible translate-y-0 scale-100 opacity-100 blur-0"
            : "pointer-events-none invisible -translate-y-2 scale-[0.97] opacity-0 blur-[3px]",
        )}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <span className="absolute -left-20 -top-28 size-72 rounded-full bg-group-blue/15 blur-3xl" />
          <span className="absolute -right-16 -top-24 size-64 rounded-full bg-ch-hospitality-2/15 blur-3xl" />
          <span className="absolute left-1/2 -top-28 size-64 -translate-x-1/2 rounded-full bg-group-blue/10 blur-3xl" />
        </span>

        <div className="relative flex items-center justify-between gap-3 px-2.5 pb-2.5 pt-1.5">
          <span className="inline-flex items-center gap-2 font-mono text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <Image
              src="/brand/talenta-group/emblem.svg"
              alt=""
              width={344}
              height={247}
              className="h-4 w-auto dark:hidden"
            />
            <Image
              src="/brand/talenta-group/emblem-dark.svg"
              alt=""
              width={344}
              height={247}
              className="hidden h-4 w-auto dark:block"
            />
            {menu.eyebrow}
          </span>
          <Link
            href={`${localePath(locale, "/")}#brands`}
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-group-blue transition-opacity hover:opacity-75"
          >
            {menu.all}
            <ArrowUpRight aria-hidden className="size-3.5" />
          </Link>
        </div>

        <div className="relative grid grid-cols-3 gap-2.5">
          {CHAPTER_SLUGS.map((slug, index) => {
            const logo = CHAPTER_LOGOS[slug];
            const accent = ACCENT[slug];
            return (
              <div
                key={slug}
                style={{
                  transitionDelay: open ? `${50 + index * 55}ms` : "0ms",
                }}
                className={cn(
                  "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  open
                    ? "translate-y-0 opacity-100"
                    : "translate-y-2 opacity-0",
                )}
              >
                <Link
                  href={localePath(locale, `/${slug}`)}
                  onClick={() => setOpen(false)}
                  onPointerEnter={() => setHovered(slug)}
                  onPointerLeave={() =>
                    setHovered((current) => (current === slug ? null : current))
                  }
                  className={cn(
                    "group/card relative flex h-full flex-col gap-3 overflow-hidden rounded-2xl border border-group-blue/15 bg-card p-4 outline-none transition-all duration-300 ease-out",
                    "hover:-translate-y-1 hover:shadow-[0_22px_44px_-24px_rgba(0,40,129,0.55)]",
                    "focus-visible:ring-2 focus-visible:ring-ring/60",
                    accent.border,
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-x-0 top-0 h-1 opacity-90 transition-opacity duration-300 group-hover/card:opacity-100",
                      accent.bar,
                    )}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_110%_at_100%_0%,var(--group-blue),transparent_58%)] opacity-[0.1] transition-opacity duration-500 group-hover/card:opacity-[0.16]"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute -right-10 -top-10 size-28 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover/card:opacity-25",
                      accent.glow,
                    )}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -bottom-5 -right-4 flex h-28 items-center opacity-[0.14] transition-all duration-500 group-hover/card:scale-[1.04] group-hover/card:opacity-[0.2] dark:opacity-[0.2] dark:group-hover/card:opacity-[0.28]"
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
                  <span className="relative block space-y-1">
                    <span className="block font-heading text-lg leading-tight font-semibold text-ink">
                      {CHAPTER_NAMES[slug]}
                    </span>
                    <span className="block text-[0.8rem] leading-relaxed text-muted-foreground">
                      {menu.items[slug]}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "relative mt-auto inline-flex items-center gap-1 pt-0.5 text-xs font-semibold",
                      accent.text,
                    )}
                  >
                    {menu.open} {CHAPTER_NAMES[slug]}
                    <ArrowUpRight
                      aria-hidden
                      className="size-3.5 transition-transform duration-300 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5"
                    />
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
