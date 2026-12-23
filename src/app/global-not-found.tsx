import Link from "next/link";
import { RootShell } from "@/components/layout/root-shell";
import { ThemeProvider } from "@/components/theme-provider";
import { Wordmark } from "@/components/layout/wordmark";
import { NotFoundView } from "@/components/not-found-view";

/**
 * Global 404 for paths outside the locale/admin layouts (unmatched top-level
 * routes, unknown admin sub-paths, unknown locale-less slugs). Renders its own
 * document because the app uses route-group root layouts.
 */
export default function GlobalNotFound() {
  return (
    <RootShell lang="en">
      <ThemeProvider>
        <div className="site-theme flex min-h-full flex-1 flex-col bg-background text-foreground">
          <header className="border-b border-border/70 bg-background/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
              <Link href="/en" aria-label="Sigma Talenta Group — home" className="rounded-lg">
                <Wordmark className="h-10" />
              </Link>
              <Link
                href="/en/contact"
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Contact
              </Link>
            </div>
          </header>
          <main className="flex flex-1 flex-col">
            <NotFoundView />
          </main>
          <footer className="border-t border-border py-6 text-center text-xs text-foreground/75">
            © {new Date().getFullYear()} Sigma Talenta Group
          </footer>
        </div>
      </ThemeProvider>
    </RootShell>
  );
}
