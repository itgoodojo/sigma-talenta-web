"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Wordmark } from "@/components/layout/wordmark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/provider";
import {
  LOCALE_LABELS,
  LOCALES,
  localePath,
  stripLocale,
  switchLocalePath,
} from "@/i18n/config";
import {
  CHAPTER_LOGOS,
  CHAPTER_NAMES,
  CHAPTER_SLUGS,
} from "@/lib/chapters";

const NAV = [
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

function rememberLocale(locale: string) {
  if (typeof document !== "undefined") {
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; samesite=lax`;
  }
}

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function LanguageSwitcher({
  className,
  block = false,
}: {
  className?: string;
  block?: boolean;
}) {
  const pathname = usePathname();
  const { locale, dict } = useI18n();

  return (
    <div
      role="group"
      aria-label={dict.nav.language}
      className={cn(
        "flex items-center rounded-full border border-border/70 bg-muted/50 p-0.5",
        block && "w-full",
        className,
      )}
    >
      {LOCALES.map((loc) => (
        <Link
          key={loc}
          href={switchLocalePath(pathname, loc)}
          onClick={() => rememberLocale(loc)}
          aria-current={loc === locale ? "true" : undefined}
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide transition-colors",
            block && "flex-1 py-1.5 text-center",
            loc === locale
              ? "bg-brand text-white"
              : "text-muted-foreground hover:text-foreground",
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

  const scrolled = useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 12,
    () => false,
  );

  const path = stripLocale(pathname);
  const isChaptersActive = CHAPTER_SLUGS.some(
    (slug) => path === `/${slug}` || path.startsWith(`/${slug}/`),
  );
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

  const menu = dict.nav.chaptersMenu;

  return (
    <header ref={headerRef} className="sticky top-0 z-50">
      <div
        className={cn(
          "transition-colors duration-300",
          scrolled
            ? "px-3 pt-2 sm:px-4"
            : "border-b border-border/70 bg-background/90 backdrop-blur-md",
        )}
      >
        <div
          className={cn(
            "mx-auto flex w-full max-w-6xl items-center justify-between gap-3 transition-all duration-300",
            scrolled
              ? "h-14 rounded-2xl border border-border/70 bg-background/95 px-3 shadow-[0_12px_32px_-18px_rgba(18,51,44,0.42)] backdrop-blur-xl sm:px-4"
              : "h-16 px-4 sm:px-6",
          )}
        >
          <Link
            href={localePath(locale, "/")}
            aria-label={dict.nav.logoAria}
            className="shrink-0 rounded-lg"
          >
            <Wordmark className="text-[1.25rem] sm:text-[1.35rem]" />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <nav
              aria-label={dict.nav.primary}
              className="hidden items-center gap-0.5 lg:flex"
            >
              <NavLink
                href={localePath(locale, "/")}
                label={dict.nav.home}
                active={isActive("/")}
              />

              {/* One "Chapters" entry with a dropdown listing the three chapters */}
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "group relative inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                      isChaptersActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground data-[state=open]:bg-muted/60 data-[state=open]:text-foreground",
                    )}
                  >
                    {dict.nav.chapters}
                    <ChevronDown
                      aria-hidden
                      className="size-3.5 transition-transform duration-300 group-data-[state=open]:rotate-180"
                    />
                    <span
                      className={cn(
                        "absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-brand transition-all duration-300",
                        isChaptersActive
                          ? "scale-x-100 opacity-100"
                          : "scale-x-0 opacity-0 group-data-[state=open]:scale-x-100 group-data-[state=open]:opacity-100",
                      )}
                    />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="center"
                  sideOffset={12}
                  className="w-[22rem] rounded-2xl border border-border/80 bg-popover/95 p-2 shadow-[0_24px_60px_-24px_rgba(18,51,44,0.45)] backdrop-blur-xl"
                >
                  <div className="px-2.5 pb-1.5 pt-1.5">
                    <span className="font-mono text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                      {menu.eyebrow}
                    </span>
                  </div>
                  {CHAPTER_SLUGS.map((slug) => {
                    const logo = CHAPTER_LOGOS[slug];
                    return (
                      <DropdownMenuItem
                        key={slug}
                        asChild
                        className="cursor-pointer rounded-xl p-0 focus:bg-muted"
                      >
                        <Link
                          href={localePath(locale, `/${slug}`)}
                          className="flex items-center gap-3 rounded-xl px-2.5 py-2.5"
                        >
                          <span className="flex h-11 w-[4.7rem] shrink-0 items-center justify-center rounded-lg border border-border bg-white px-2">
                            <Image
                              src={logo.src}
                              alt={logo.alt}
                              width={logo.width}
                              height={logo.height}
                              loading="eager"
                              className="h-6 w-auto object-contain"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-ink">
                              {CHAPTER_NAMES[slug]}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                              {menu.items[slug]}
                            </span>
                          </span>
                          <ArrowUpRight
                            aria-hidden
                            className="size-4 shrink-0 text-muted-foreground/70"
                          />
                        </Link>
                      </DropdownMenuItem>
                    );
                  })}
                  <div className="mt-1 border-t border-border/70 px-2.5 pb-0.5 pt-2">
                    <Link
                      href={`${localePath(locale, "/")}#chapters`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-deep transition-colors hover:text-ink"
                    >
                      {menu.all}
                      <ArrowUpRight aria-hidden className="size-3.5" />
                    </Link>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              {NAV.map((item) => (
                <NavLink
                  key={item.href}
                  href={localePath(locale, item.href)}
                  label={dict.nav[item.key]}
                  active={isActive(item.href)}
                />
              ))}
            </nav>

            <LanguageSwitcher className="hidden sm:flex" />

            <ThemeToggle
              label={dict.a11y.toggleTheme}
              className="hidden sm:grid"
            />

            <Button
              asChild
              variant="brand"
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
              className="inline-flex size-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted lg:hidden"
            >
              {open ? (
                <X aria-hidden className="size-5" />
              ) : (
                <Menu aria-hidden className="size-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {open ? (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden
            onClick={() => setOpen(false)}
            className="fixed inset-x-0 bottom-0 top-16 z-30 cursor-default bg-foreground/25 backdrop-blur-[2px] lg:hidden"
          />
          <div
            id="mobile-menu"
            className="fixed inset-x-3 top-[4.5rem] z-40 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-3xl border border-border bg-background/95 shadow-[0_24px_60px_-24px_rgba(18,51,44,0.45)] backdrop-blur-xl lg:hidden"
          >
            <Container className="flex flex-col py-4">
              <nav aria-label={dict.nav.primary} className="flex flex-col gap-0.5">
                {[{ href: "/", key: "home" as const }, ...NAV].map((item) => (
                  <Link
                    key={item.href}
                    href={localePath(locale, item.href)}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-4 py-3 transition-colors",
                      isActive(item.href) ? "bg-accent/70" : "hover:bg-muted/60",
                    )}
                  >
                    <span className="font-heading text-xl font-semibold tracking-tight text-foreground">
                      {dict.nav[item.key]}
                    </span>
                    <ArrowUpRight aria-hidden className="size-5 text-brand-deep/70" />
                  </Link>
                ))}
              </nav>

              <div className="mt-2 border-t border-border/70 pt-3">
                <p className="px-4 pb-1 font-mono text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  {dict.nav.chapters}
                </p>
                <div className="flex flex-col gap-0.5">
                  {CHAPTER_SLUGS.map((slug) => {
                    const logo = CHAPTER_LOGOS[slug];
                    return (
                      <Link
                        key={slug}
                        href={localePath(locale, `/${slug}`)}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-2xl px-4 py-2.5 transition-colors hover:bg-muted/60"
                      >
                        <span className="flex h-11 w-[4.7rem] shrink-0 items-center justify-center rounded-lg border border-border bg-white px-2">
                          <Image
                            src={logo.src}
                            alt={logo.alt}
                            width={logo.width}
                            height={logo.height}
                            className="h-6 w-auto object-contain"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-ink">
                            {CHAPTER_NAMES[slug]}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                            {menu.items[slug]}
                          </span>
                        </span>
                        <ArrowUpRight aria-hidden className="size-4 shrink-0 text-brand-deep/70" />
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 space-y-3 border-t border-border/70 px-1 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <LanguageSwitcher className="flex-1" />
                  <ThemeToggle label={dict.a11y.toggleTheme} />
                </div>
                <Button
                  asChild
                  variant="brand"
                  size="cta"
                  className="h-11 w-full justify-center rounded-full text-sm font-semibold"
                >
                  <Link
                    href={localePath(locale, "/contact")}
                    onClick={() => setOpen(false)}
                  >
                    {dict.nav.contactCta}
                  </Link>
                </Button>
              </div>
            </Container>
          </div>
        </>
      ) : null}
    </header>
  );
}

function NavLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative rounded-full px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "text-foreground"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
      )}
    >
      {label}
      <span
        className={cn(
          "absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-brand transition-all duration-300",
          active ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0",
        )}
      />
    </Link>
  );
}
