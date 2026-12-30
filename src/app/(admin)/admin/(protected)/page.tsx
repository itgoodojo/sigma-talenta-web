import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  ExternalLink,
  Images,
  KeyRound,
  Mail,
  Newspaper,
  Puzzle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { apiFetch, apiFetchList } from "@/lib/api";
import { formatDateTime, roleLabel } from "@/lib/admin";
import { mediaUrl } from "@/lib/media";
import { BRAND_DOTS, brandLabel } from "@/lib/product-brand";
import type { AdminStats, Article, Client, Lead, TeamMember } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function AdminDashboard() {
  const user = await getSession();
  if (user && (user.role === "AUTHOR" || user.role === "EDITOR")) {
    redirect("/admin/articles");
  }
  const isSuper = user?.role === "SUPER_ADMIN";
  const firstName =
    user?.name?.trim().split(/\s+/)[0] ?? user?.email?.split("@")[0] ?? "there";
  const scopeName = isSuper ? "All brands" : (user?.product?.name ?? "Your brand");

  const [statsResult, leadsResult, articlesResult, clientsResult, teamResult] =
    await Promise.allSettled([
      apiFetch<AdminStats>(`/admin/stats${isSuper ? "?all=true" : ""}`),
      apiFetchList<Lead>(`/admin/leads?limit=4${isSuper ? "&all=true" : ""}`),
      apiFetchList<Article>(`/admin/articles?limit=4${isSuper ? "&all=true" : ""}`),
      apiFetchList<Client>(`/admin/clients?limit=1${isSuper ? "&all=true" : ""}`),
      isSuper
        ? apiFetchList<TeamMember>("/admin/team?limit=1")
        : Promise.resolve(null),
    ]);

  const stats = statsResult.status === "fulfilled" ? statsResult.value : null;
  const leads = leadsResult.status === "fulfilled" ? leadsResult.value.items : null;
  const articles =
    articlesResult.status === "fulfilled" ? articlesResult.value.items : null;
  const clientTotal =
    clientsResult.status === "fulfilled"
      ? (clientsResult.value.meta?.total ?? null)
      : null;
  const teamTotal =
    teamResult.status === "fulfilled" && teamResult.value
      ? (teamResult.value.meta?.total ?? null)
      : null;

  const tiles = [
    {
      title: "Articles",
      value: stats ? stats.articles.PUBLISHED : null,
      sub: stats
        ? `${stats.articles.DRAFT} draft · ${stats.articles.ARCHIVED} archived`
        : "Unavailable",
      href: "/admin/articles",
      icon: Newspaper,
    },
    {
      title: "Clients",
      value: clientTotal,
      sub: `Logos · ${scopeName}`,
      href: "/admin/clients",
      icon: Building2,
    },
    {
      title: "New leads",
      value: stats ? stats.leads.NEW : null,
      sub: stats
        ? `${stats.leads.total} total · ${stats.leads.overdueFollowUps ?? 0} overdue`
        : "Unavailable",
      href: "/admin/leads?status=NEW",
      icon: Mail,
    },
    {
      title: "Media",
      value: stats ? stats.media.total : null,
      sub: stats ? formatBytes(stats.media.bytes) : "Unavailable",
      href: "/admin/media",
      icon: Images,
    },
  ];

  const quickActions = [
    {
      title: "New article",
      sub: "Write and publish a blog post",
      href: "/admin/articles/new",
      icon: Newspaper,
    },
    {
      title: "New client",
      sub: "Add a logo to the clients wall",
      href: "/admin/clients/new",
      icon: Building2,
    },
    {
      title: "Upload media",
      sub: "Open the media library",
      href: "/admin/media",
      icon: Images,
    },
    ...(isSuper
      ? [
          {
            title: "New team member",
            sub: "Add to the About page",
            href: "/admin/team/new",
            icon: Users,
          },
          {
            title: "New user",
            sub: "Create a console login",
            href: "/admin/users/new",
            icon: ShieldCheck,
          },
        ]
      : []),
    {
      title: "Admin guide",
      sub: "Panduan lengkap (Bahasa Indonesia)",
      href: "/admin/panduan",
      icon: BookOpen,
    },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName}.`}
        description={`${roleLabel(user?.role ?? "PRODUCT_ADMIN")} · ${scopeName}. Overview of articles, clients, leads, and media for sigma-talenta.com.`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm" className="h-9 rounded-full px-4">
              <Link href="/admin/panduan">
                <BookOpen aria-hidden className="size-4" />
                Admin guide
              </Link>
            </Button>
            <Button asChild size="sm" className="h-9 rounded-full px-4">
              <Link href="/admin/articles/new">New article</Link>
            </Button>
          </div>
        }
      />

      {user?.mustChangePassword ? (
        <p className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-600/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
          <span>
            You are still using an initial password. Change it to keep your account
            secure.
          </span>
          <Button asChild variant="outline" size="sm" className="h-8 rounded-full px-3.5">
            <Link href="/admin/account">Change password</Link>
          </Button>
        </p>
      ) : null}

      {/* KPI tiles */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((tile) => (
          <Link
            key={tile.title}
            href={tile.href}
            className="group rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(18,51,44,0.04)] transition-colors hover:border-brand/50"
          >
            <div className="flex items-center justify-between">
              <span className="grid size-9 place-items-center rounded-xl bg-muted text-brand-deep">
                <tile.icon aria-hidden className="size-4" />
              </span>
              <ArrowRight
                aria-hidden
                className="size-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-deep"
              />
            </div>
            <div className="mt-4 font-heading text-3xl font-semibold tracking-tight text-ink">
              {tile.value ?? "—"}
            </div>
            <div className="mt-1 text-sm font-medium text-foreground">{tile.title}</div>
            <div className="text-xs text-muted-foreground">{tile.sub}</div>
          </Link>
        ))}
      </div>

      {/* Lead pipeline snapshot */}
      {stats?.leads.byStatus ? (
        <section className="mt-6 rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-sm font-semibold text-ink">Lead pipeline</h2>
            <span className="text-xs text-muted-foreground">
              {stats.leads.newThisWeek ?? 0} new this week ·{" "}
              {stats.leads.withoutOwner ?? 0} without owner ·{" "}
              <Link
                href="/admin/leads/board?view=overdue"
                className="font-medium text-destructive hover:underline"
              >
                {stats.leads.overdueFollowUps ?? 0} overdue follow-up
              </Link>
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(
              [
                "NEW",
                "CONTACTED",
                "QUALIFIED",
                "PROPOSAL",
                "CLOSED",
                "LOST",
                "SPAM",
              ] as const
            ).map((status) => (
              <Link
                key={status}
                href={`/admin/leads?status=${status}`}
                className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/60 px-3 py-1.5 text-xs font-medium text-foreground/80 transition-colors hover:border-brand/50 hover:text-foreground"
              >
                <StatusBadge status={status} />
                <span className="font-semibold tabular-nums">
                  {stats.leads.byStatus?.[status] ?? 0}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Recent articles + leads */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)] lg:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
            <h2 className="font-heading text-base font-semibold text-ink">
              Recent articles
            </h2>
            <Button asChild variant="outline" size="sm" className="h-8 rounded-full px-3.5">
              <Link href="/admin/articles">View all</Link>
            </Button>
          </div>
          {articles && articles.length > 0 ? (
            <ul className="divide-y divide-border/70">
              {articles.map((article) => (
                <li key={article.id}>
                  <Link
                    href={`/admin/articles/${article.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
                  >
                    <span className="hidden h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted sm:flex">
                      {article.coverImage ? (
                        <Image
                          src={mediaUrl(article.coverImage)}
                          alt=""
                          width={128}
                          height={88}
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Newspaper aria-hidden className="size-4 text-muted-foreground/60" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {article.title}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                        {article.product ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              aria-hidden
                              className={cn(
                                "size-1.5 rounded-full",
                                BRAND_DOTS[article.product.code] ?? "bg-brand",
                              )}
                            />
                            {brandLabel(article.product)}
                          </span>
                        ) : null}
                        <span aria-hidden>·</span>
                        <span>{formatDateTime(article.publishedAt ?? article.createdAt)}</span>
                      </span>
                    </span>
                    <StatusBadge status={article.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-6 text-sm text-muted-foreground">
              {articles === null
                ? "Articles are unavailable right now."
                : "No articles yet. Write the first article to see it on the public blog."}
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
          <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
            <h2 className="font-heading text-base font-semibold text-ink">Recent leads</h2>
            <Button asChild variant="outline" size="sm" className="h-8 rounded-full px-3.5">
              <Link href="/admin/leads">View all</Link>
            </Button>
          </div>
          {leads && leads.length > 0 ? (
            <ul className="divide-y divide-border/70">
              {leads.map((lead) => (
                <li key={lead.id}>
                  <Link
                    href={`/admin/leads/${lead.id}`}
                    className="block px-5 py-3.5 transition-colors hover:bg-muted/40"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                        {lead.name}
                      </span>
                      <StatusBadge status={lead.status} />
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                      <span className="truncate">{lead.email ?? lead.whatsapp}</span>
                      <span aria-hidden>·</span>
                      <span>{formatDateTime(lead.createdAt)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-6 text-sm text-muted-foreground">
              {leads === null
                ? "Leads are unavailable right now."
                : "No messages yet. Submissions from the contact form will land here."}
            </p>
          )}
        </section>
      </div>

      {/* Quick actions + guide & account */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(18,51,44,0.04)] lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-base font-semibold text-ink">
              Quick actions
            </h2>
            <Puzzle aria-hidden className="size-4 text-muted-foreground/60" />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="group flex items-center gap-3 rounded-xl border border-border bg-background/60 p-3.5 transition-colors hover:border-brand/50 hover:bg-muted/40"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-deep">
                  <action.icon aria-hidden className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-foreground">
                    {action.title}
                  </span>
                  <span className="block text-xs leading-5 text-muted-foreground">
                    {action.sub}
                  </span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="ml-auto size-4 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-deep"
                />
              </Link>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-brand/20 bg-brand/[0.05] p-5">
            <span className="grid size-10 place-items-center rounded-xl bg-brand text-primary-foreground">
              <BookOpen aria-hidden className="size-5" />
            </span>
            <h2 className="mt-4 font-heading text-lg font-semibold text-ink">
              Panduan Admin
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-foreground/75">
              Panduan lengkap berbahasa Indonesia — dari Dashboard, artikel, brand,
              klien, tim, lead, media, kelola pengguna, sampai ganti password.
            </p>
            <Button asChild className="mt-4 h-9 rounded-full px-4 text-sm">
              <Link href="/admin/panduan">
                Baca panduan
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </Button>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-heading text-sm font-semibold text-ink">Your account</h2>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {roleLabel(user?.role ?? "PRODUCT_ADMIN")} · {scopeName}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm" className="h-8 rounded-full px-3.5">
                <Link href="/admin/account">
                  <KeyRound aria-hidden className="size-3.5" />
                  Account &amp; password
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="h-8 rounded-full px-3.5">
                <a href="/en" target="_blank" rel="noreferrer">
                  <ExternalLink aria-hidden className="size-3.5" />
                  View site
                </a>
              </Button>
            </div>
            {isSuper && stats ? (
              <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-border/70 pt-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Brands</dt>
                  <dd className="font-semibold text-foreground">{stats.chapters}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Users</dt>
                  <dd className="font-semibold text-foreground">{stats.admins}</dd>
                </div>
                {teamTotal !== null ? (
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Team</dt>
                    <dd className="font-semibold text-foreground">{teamTotal}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
