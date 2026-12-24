"use client";

import { usePathname } from "next/navigation";

const LABELS: Record<string, string> = {
  "": "Dashboard",
  chapters: "Brands",
  clients: "Clients",
  team: "Team",
  articles: "Articles",
  activity: "Activity",
  panduan: "Panduan",
  users: "Admins",
  account: "Account",
  leads: "Leads",
  media: "Media",
};

/** Shows the current admin section (and New/Edit) in the top bar. */
export function AdminTopbarTitle() {
  const pathname = usePathname();
  const parts = (pathname ?? "")
    .replace(/^\/admin\/?/, "")
    .split("/")
    .filter(Boolean);
  const root = parts[0] ?? "";
  const base = LABELS[root] ?? "Dashboard";
  const sub =
    parts.length > 1
      ? parts[1] === "new"
        ? "New"
        : root === "account"
          ? parts[1].charAt(0).toUpperCase() + parts[1].slice(1)
          : "Edit"
      : null;

  return (
    <span className="flex items-center gap-2 text-sm">
      <span className="font-medium text-foreground">{base}</span>
      {sub ? (
        <>
          <span aria-hidden className="text-muted-foreground">
            /
          </span>
          <span className="text-muted-foreground">{sub}</span>
        </>
      ) : null}
    </span>
  );
}
