import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Images, Mail, Puzzle } from "lucide-react";
import { getSession } from "@/lib/auth";
import { apiFetch, apiFetchList } from "@/lib/api";
import { formatDateTime } from "@/lib/admin";
import type { AdminStats, Lead } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";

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
  const firstName =
    user?.name?.trim().split(/\s+/)[0] ?? user?.email?.split("@")[0] ?? "there";

  const [statsResult, leadsResult] = await Promise.allSettled([
    apiFetch<AdminStats>("/admin/stats"),
    apiFetchList<Lead>("/admin/leads?limit=5"),
  ]);
  const stats = statsResult.status === "fulfilled" ? statsResult.value : null;
  const leads = leadsResult.status === "fulfilled" ? leadsResult.value.items : null;

  const tiles = [
    {
      title: "Brands",
      value: stats ? stats.chapters : null,
      sub: "Specialist brands",
      href: "/admin/chapters",
      icon: Puzzle,
    },
    {
      title: "New leads",
      value: stats ? stats.leads.NEW : null,
      sub: stats ? `${stats.leads.total} messages in total` : "Unavailable",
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

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName}.`}
        description="This is the admin console for sigma-talenta.com — the three-brand group portal."
      />

      {user?.mustChangePassword ? (
        <p className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-600/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-800">
          <span>You are still using an initial password. Change it to keep your account secure.</span>
          <Button asChild variant="outline" size="sm" className="h-8 rounded-full px-3.5">
            <Link href="/admin/account/password">Change password</Link>
          </Button>
        </p>
      ) : null}

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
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

      <section className="mt-8 rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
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
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 transition-colors hover:bg-muted/40"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {lead.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {lead.email ?? lead.whatsapp}
                      {lead.leadType ? ` · ${lead.leadType.name}` : ""}
                    </span>
                  </span>
                  <StatusBadge status={lead.status} />
                  <span className="w-36 shrink-0 text-right text-xs text-muted-foreground">
                    {formatDateTime(lead.createdAt)}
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
  );
}
