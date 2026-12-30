import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  ChevronRight,
  ClipboardList,
  Download,
  Images,
  Info,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Lightbulb,
  Mail,
  Newspaper,
  Puzzle,
  Settings,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ADMIN_GUIDE,
  ADMIN_GUIDE_PDF_PATH,
  ADMIN_GUIDE_SECTIONS,
  ADMIN_GUIDE_UPDATED,
  type GuideIcon,
  type GuideSection,
  type GuideTone,
} from "@/content/admin-guide";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Panduan Admin",
};

const SECTION_ICONS: Record<GuideIcon, LucideIcon> = {
  dashboard: LayoutDashboard,
  articles: Newspaper,
  brands: Puzzle,
  clients: Building2,
  settings: Settings,
  team: Users,
  leads: Mail,
  leadTypes: ClipboardList,
  media: Images,
  activity: Activity,
  admins: UsersRound,
  password: KeyRound,
  faq: LifeBuoy,
};

const TONE_STYLES: Record<
  GuideTone,
  { box: string; icon: string; Icon: LucideIcon }
> = {
  tip: {
    box: "border-emerald-600/20 bg-emerald-500/[0.07]",
    icon: "text-emerald-700 dark:text-emerald-300",
    Icon: Lightbulb,
  },
  important: {
    box: "border-sky-600/20 bg-sky-500/[0.07]",
    icon: "text-sky-700 dark:text-sky-300",
    Icon: Info,
  },
  warning: {
    box: "border-amber-600/25 bg-amber-500/[0.08]",
    icon: "text-amber-700 dark:text-amber-300",
    Icon: AlertTriangle,
  },
};

function tocLabel(section: GuideSection): string {
  if (section.shortTitle) return section.shortTitle;
  if (section.title.startsWith("Tanya Jawab")) return "Tanya Jawab";
  return section.title.split(" — ")[0];
}

export default function AdminGuidePage() {
  return (
    <div className="panduan-print">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(18,51,44,0.04)] sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 size-56 rounded-full bg-brand/[0.06] blur-2xl"
        />
        <div className="relative max-w-3xl">
          <p className="inline-flex items-center gap-2 font-mono text-[0.68rem] font-medium uppercase tracking-[0.18em] text-brand-deep">
            <BookOpen aria-hidden className="size-3.5" />
            Panduan internal
          </p>
          <h1 className="mt-3 text-balance font-heading text-3xl font-semibold tracking-tight text-secondary sm:text-4xl">
            {ADMIN_GUIDE.title}
          </h1>
          <p className="mt-3 max-w-2xl text-pretty text-sm leading-7 text-muted-foreground sm:text-base">
            {ADMIN_GUIDE.intro}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-foreground/75">
              <Users aria-hidden className="size-3.5" />
              Untuk Super Admin &amp; Brand Admin
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-foreground/75">
              Diperbarui {ADMIN_GUIDE_UPDATED}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-foreground/75">
              Bahasa Indonesia
            </span>
          </div>
          <div className="no-print mt-6 flex flex-wrap gap-2">
            <Button asChild className="h-9 rounded-full px-4 text-sm">
              <Link href="/admin">
                <LayoutDashboard aria-hidden className="size-4" />
                Kembali ke Dashboard
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-9 rounded-full px-4 text-sm">
              <a href={ADMIN_GUIDE_PDF_PATH} download>
                <Download aria-hidden className="size-4" />
                Download PDF
              </a>
            </Button>
            <Button asChild variant="outline" className="h-9 rounded-full px-4 text-sm">
              <a href="#faq">
                <LifeBuoy aria-hidden className="size-4" />
                Tanya jawab cepat
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Mobile TOC */}
      <nav
        aria-label="Isi panduan"
        className="no-print mt-5 flex gap-2 overflow-x-auto pb-1 lg:hidden"
      >
        {ADMIN_GUIDE_SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className="shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground/75 transition-colors hover:border-brand/50 hover:text-foreground"
          >
            {tocLabel(section)}
          </a>
        ))}
      </nav>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
        {/* Desktop TOC */}
        <aside className="no-print hidden lg:block">
          <div className="sticky top-24">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
              <p className="px-1 font-mono text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Isi panduan
              </p>
              <nav aria-label="Isi panduan" className="mt-2.5 space-y-0.5">
                {ADMIN_GUIDE_SECTIONS.map((section, index) => {
                  const Icon = SECTION_ICONS[section.icon];
                  return (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className="group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground/75 transition-colors hover:bg-muted/70 hover:text-foreground"
                    >
                      <span className="font-mono text-[10px] text-muted-foreground/70">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <Icon
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground group-hover:text-brand-deep"
                      />
                      <span className="truncate">{tocLabel(section)}</span>
                    </a>
                  );
                })}
              </nav>
              <div className="mt-3 border-t border-border/70 pt-3">
                <Link
                  href="/admin"
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
                >
                  <ArrowLeft aria-hidden className="size-3.5" />
                  Kembali ke Dashboard
                </Link>
              </div>
            </div>
          </div>
        </aside>

        {/* Content */}
        <div className="min-w-0 space-y-6">
          {ADMIN_GUIDE_SECTIONS.map((section, index) => {
            const Icon = SECTION_ICONS[section.icon];
            return (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(18,51,44,0.04)] sm:p-7"
              >
                <div className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-deep">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-muted-foreground/70">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h2 className="font-heading text-xl font-semibold tracking-[-0.01em] text-ink sm:text-2xl">
                        {section.title}
                      </h2>
                      {section.badge ? (
                        <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 ring-1 ring-amber-600/20 dark:text-amber-300">
                          {section.badge}
                        </span>
                      ) : null}
                      {section.path ? (
                        <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                          {section.path}
                        </code>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                      {section.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-5">
                  {section.paragraphs?.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 48)}
                      className="text-sm leading-7 text-foreground/85"
                    >
                      {paragraph}
                    </p>
                  ))}

                  {section.steps && section.steps.length > 0 ? (
                    <ol className="space-y-3.5">
                      {section.steps.map((step, stepIndex) => (
                        <li key={step.title} className="flex gap-3">
                          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand/10 font-mono text-[11px] font-semibold text-brand-deep">
                            {stepIndex + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground">
                              {step.title}
                            </p>
                            <p className="mt-1 text-sm leading-6 text-foreground/80">
                              {step.text}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  ) : null}

                  {section.bullets && section.bullets.length > 0 ? (
                    <ul className="space-y-2.5">
                      {section.bullets.map((bullet) => (
                        <li key={bullet.label} className="flex gap-3">
                          <span
                            aria-hidden
                            className="mt-[0.6rem] size-1.5 shrink-0 rounded-full bg-brand/60"
                          />
                          <p className="text-sm leading-6 text-foreground/80">
                            <strong className="font-semibold text-foreground">
                              {bullet.label}
                            </strong>{" "}
                            — {bullet.text}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {section.flows && section.flows.length > 0 ? (
                    <div className="grid gap-3">
                      {section.flows.map((flow) => (
                        <div
                          key={flow.name}
                          className="rounded-xl border border-border bg-background/60 p-4"
                        >
                          <p className="text-sm font-semibold text-foreground">
                            {flow.name}
                          </p>
                          <ol className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-2">
                            {flow.steps.map((step, stepIndex) => (
                              <li key={step} className="flex items-center gap-1.5">
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs leading-5 text-foreground/85">
                                  <span className="font-mono text-[10px] font-semibold text-brand-deep">
                                    {stepIndex + 1}
                                  </span>
                                  {step}
                                </span>
                                {stepIndex < flow.steps.length - 1 ? (
                                  <ChevronRight
                                    aria-hidden
                                    className="size-3.5 shrink-0 text-muted-foreground/50"
                                  />
                                ) : null}
                              </li>
                            ))}
                          </ol>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {section.impact && section.impact.length > 0 ? (
                    <div className="overflow-x-auto rounded-xl border border-border">
                      <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/50">
                            <th
                              scope="col"
                              className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground"
                            >
                              Aksi / perubahan
                            </th>
                            <th
                              scope="col"
                              className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground"
                            >
                              Dampak &amp; akibat
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {section.impact.map((row) => (
                            <tr
                              key={row.action}
                              className="border-b border-border/60 last:border-0"
                            >
                              <th
                                scope="row"
                                className="w-[38%] px-4 py-3 align-top text-sm font-medium text-foreground"
                              >
                                {row.action}
                                {row.note ? (
                                  <span className="mt-1 block text-xs font-normal text-muted-foreground">
                                    {row.note}
                                  </span>
                                ) : null}
                              </th>
                              <td className="px-4 py-3 align-top text-sm leading-6 text-foreground/80">
                                {row.result}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}

                  {section.callouts && section.callouts.length > 0 ? (
                    <div className="grid gap-3">
                      {section.callouts.map((callout) => {
                        const tone = TONE_STYLES[callout.tone];
                        return (
                          <div
                            key={callout.title}
                            className={cn("flex gap-3 rounded-xl border p-4", tone.box)}
                          >
                            <tone.Icon
                              aria-hidden
                              className={cn("mt-0.5 size-4 shrink-0", tone.icon)}
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground">
                                {callout.title}
                              </p>
                              <p className="mt-1 text-sm leading-6 text-foreground/80">
                                {callout.text}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}

                  {section.faqs && section.faqs.length > 0 ? (
                    <div className="space-y-2.5">
                      {section.faqs.map((faq) => (
                        <details
                          key={faq.q}
                          className="group rounded-xl border border-border bg-background/60 px-4 py-3 open:bg-muted/30"
                        >
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
                            {faq.q}
                            <ChevronRight
                              aria-hidden
                              className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
                            />
                          </summary>
                          <p className="mt-2.5 text-sm leading-6 text-foreground/80">
                            {faq.a}
                          </p>
                        </details>
                      ))}
                    </div>
                  ) : null}
                </div>
              </section>
            );
          })}

          {/* Footer note */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/30 px-5 py-4 text-sm text-muted-foreground">
            <p className="max-w-xl leading-6">
              Panduan ini bersumber dari{" "}
              <code className="rounded bg-background px-1 py-0.5 font-mono text-[11px]">
                src/content/admin-guide.json
              </code>{" "}
              (hard-coded, Bahasa Indonesia) — halaman ini dan file PDF memakai
              sumber yang sama, diperbarui {ADMIN_GUIDE_UPDATED}. Ada yang belum
              terjawab? Hubungi Super Admin.
            </p>
            <Button asChild variant="outline" size="sm" className="h-8 rounded-full px-3.5">
              <Link href="/admin">
                Dashboard
                <ArrowUpRight aria-hidden className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
