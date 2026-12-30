import type { Metadata } from "next";
import Link from "next/link";
import { apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { BOARD_STATUSES } from "@/lib/leads";
import type { Lead } from "@/lib/types";
import { LeadBoard } from "@/components/admin/lead-board";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Lead pipeline",
};

export default async function AdminLeadBoardPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const sp = await searchParams;
  const view = sp.view === "overdue" ? "overdue" : "board";
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";
  const scope = isSuperAdmin ? "&all=true" : "";

  let leads: Lead[] = [];
  if (view === "overdue") {
    const result = await apiFetchList<Lead>(
      `/admin/leads?overdue=true&limit=100${scope}`,
    );
    leads = result.items;
  } else {
    const results = await Promise.all(
      BOARD_STATUSES.map((status) =>
        apiFetchList<Lead>(
          `/admin/leads?status=${status}&limit=100${scope}`,
        ).catch(() => ({ items: [] as Lead[], meta: null })),
      ),
    );
    leads = results.flatMap((result) => result.items);
  }

  const tabs = [
    { label: "List", href: "/admin/leads", active: false },
    { label: "Board", href: "/admin/leads/board", active: view === "board" },
    {
      label: "Overdue",
      href: "/admin/leads/board?view=overdue",
      active: view === "overdue",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Lead pipeline"
        description="Move leads across NEW → CONTACTED → QUALIFIED → PROPOSAL → CLOSED / LOST. Every move is saved and recorded in the lead's activity timeline. SPAM is hidden from the board."
      />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
          {tabs.map((tab) => (
            <Button
              key={tab.label}
              asChild
              size="sm"
              variant={tab.active ? "default" : "ghost"}
              className="h-8 rounded-full px-3.5 text-xs"
            >
              <Link href={tab.href} aria-current={tab.active ? "page" : undefined}>
                {tab.label}
              </Link>
            </Button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">
          Drag a card to a column, or use the status dropdown on each card (keyboard
          accessible).
        </span>
      </div>

      <div className="mt-5">
        <LeadBoard initialLeads={leads} view={view} />
      </div>
    </div>
  );
}
