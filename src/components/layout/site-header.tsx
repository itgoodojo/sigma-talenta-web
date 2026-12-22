"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/provider";
import {
  LOCALE_LABELS,
  LOCALES,
  localePath,
  stripLocale,
  switchLocalePath,
} from "@/i18n/config";

const NAV = [
  { href: "/professional", key: "professional" },
  { href: "/manpower", key: "manpower" },
  { href: "/hospitality", key: "hospitality" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

function rememberLocale(locale: string) {
  if (typeof document !== "undefined") {
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; samesite=lax`;
  }
}

function LanguageSwitcher({ className }: { className?: string }) {
  const pathname = usePathname();
  const { locale, dict } = useI18n();

  return (
    <div
      role="group"
      aria-label={dict.nav.language}
      className={cn("flex items-center gap-0.5", className)}
    >
      {LOCALES.map((loc) => (
        <Link
          key={loc}
          href={switchLocalePath(pathname, loc)}
          onClick={() => rememberLocale(loc)}
          aria-current={loc === locale ? "true" : undefined}
          className={cn(
            "rounded-full px-2 py-1 text-xs font-semibold tracking-wide transition-colors",
            loc === locale
              ? "bg-navy text-white"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          {LOCALE_LABELS[loc]}
        </Link>
      ))}
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { locale, dict } = useI18n();

  const path = stripLocale(pathname);
  const isActive = (href: string) =>
    href === "/" ? path === "/" : path.startsWith(href);

  // Close the mobile menu whenever the route changes (adjust state on prop change).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (open) setOpen(false);
  }

  // Close on Escape (returning focus to the toggle) or on outside pointerdown.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        headerRef.current &&
        event.target instanceof Node &&
        !headerRef.current.contains(event.target)
      ) {
        setOpen(false);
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

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-md"
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href={localePath(locale, "/")}
          aria-label={dict.nav.logoAria}
          className="shrink-0 rounded-lg"
        >
          <Wordmark className="text-[1.3rem] sm:text-[1.4rem]" />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <nav
            aria-label={dict.nav.primary}
            className="hidden items-center gap-0.5 lg:flex"
          >
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={localePath(locale, item.href)}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3 py-2 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                {dict.nav[item.key]}
                <span
                  className={cn(
                    "absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-brass transition-all duration-300",
                    isActive(item.href)
                      ? "scale-x-100 opacity-100"
                      : "scale-x-0 opacity-0",
                  )}
                />
              </Link>
            ))}
          </nav>

          <LanguageSwitcher className="hidden sm:flex" />

          <Button
            asChild
            variant="brass"
            size="cta"
            className="hidden h-9 px-5 text-[0.8rem] lg:inline-flex"
          >
            <Link href={localePath(locale, "/contact")}>
              {dict.nav.contactCta}
            </Link>
          </Button>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={dict.nav.toggleMenu}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted lg:hidden"
          >
            {open ? (
              <X aria-hidden className="size-5" />
            ) : (
              <Menu aria-hidden className="size-5" />
            )}
          </button>
        </div>
      </Container>

      {open ? (
        <div
          id="mobile-menu"
          className="border-t border-border bg-background lg:hidden"
        >
          <Container className="flex flex-col py-4">
            <nav
              aria-label={dict.nav.primary}
              className="flex flex-col gap-1"
            >
              {[{ href: "/", key: "home" as const }, ...NAV].map((item) => (
                <Link
                  key={item.href}
                  href={localePath(locale, item.href)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  {dict.nav[item.key]}
                </Link>
              ))}
            </nav>

            <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-4">
              <LanguageSwitcher />
              <Button asChild variant="brass" size="cta" className="h-9 px-5 text-[0.8rem]">
                <Link href={localePath(locale, "/contact")}>
                  {dict.nav.contactCta}
                </Link>
              </Button>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
