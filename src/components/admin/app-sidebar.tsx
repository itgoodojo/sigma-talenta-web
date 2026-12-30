"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpen,
  Building2,
  ClipboardList,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Newspaper,
  Puzzle,
  Settings,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { logout } from "@/actions/auth";
import { adminInitials, roleLabel } from "@/lib/admin";
import type { AuthUser } from "@/lib/types";

type NavItem = { title: string; url: string; icon: LucideIcon };
type NavSection = { label: string; items: NavItem[] };

const DASHBOARD: NavItem = {
  title: "Dashboard",
  url: "/admin",
  icon: LayoutDashboard,
};

/** Group-portal modules only (Admin console) — role-filtered by caller. */
function sectionsForRole(role: AuthUser["role"]): NavSection[] {
  const isSuper = role === "SUPER_ADMIN";
  if (role === "AUTHOR") {
    return [
      {
        label: "Editorial",
        items: [{ title: "Articles", url: "/admin/articles", icon: Newspaper }],
      },
      {
        label: "Bantuan",
        items: [{ title: "Panduan", url: "/admin/panduan", icon: BookOpen }],
      },
    ];
  }
  if (role === "EDITOR") {
    return [
      {
        label: "Editorial",
        items: [{ title: "Articles", url: "/admin/articles", icon: Newspaper }],
      },
      {
        label: "Library",
        items: [{ title: "Media", url: "/admin/media", icon: Images }],
      },
      {
        label: "Bantuan",
        items: [{ title: "Panduan", url: "/admin/panduan", icon: BookOpen }],
      },
    ];
  }
  return [
    {
      label: "Portal",
      items: [
        { title: "Articles", url: "/admin/articles", icon: Newspaper },
        { title: "Brands", url: "/admin/chapters", icon: Puzzle },
        { title: "Clients", url: "/admin/clients", icon: Building2 },
        { title: "Site Settings", url: "/admin/settings", icon: Settings },
        ...(isSuper
          ? [{ title: "Team", url: "/admin/team", icon: Users }]
          : []),
      ],
    },
    {
      label: "Inbox",
      items: [
        { title: "Leads", url: "/admin/leads", icon: Mail },
        { title: "Lead types", url: "/admin/lead-types", icon: ClipboardList },
      ],
    },
    {
      label: "Library",
      items: [{ title: "Media", url: "/admin/media", icon: Images }],
    },
    {
      label: "Administration",
      items: [
        { title: "Activity", url: "/admin/activity", icon: Activity },
        ...(isSuper
          ? [{ title: "Users", url: "/admin/users", icon: UsersRound }]
          : []),
      ],
    },
    {
      label: "Bantuan",
      items: [{ title: "Panduan", url: "/admin/panduan", icon: BookOpen }],
    },
  ];
}

/** Shared nav item look: 36px rows, muted icon, brand bar + tinted bg when active. */
const ITEM_CLASS =
  "relative h-9 gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-sidebar-foreground/80 transition-colors hover:bg-white/10 hover:text-white data-active:bg-white/[0.13] data-active:font-semibold data-active:text-white data-active:shadow-[inset_2px_0_0_0_var(--sidebar-primary)] [&>svg]:size-4 [&>svg]:opacity-70 data-active:[&>svg]:text-[var(--sidebar-primary)] data-active:[&>svg]:opacity-100";

function NavLink({
  item,
  pathname,
  badge,
}: {
  item: NavItem;
  pathname: string;
  badge?: number;
}) {
  const active =
    item.url === "/admin" ? pathname === "/admin" : pathname.startsWith(item.url);
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={active}
        tooltip={item.title}
        className={ITEM_CLASS}
      >
        <Link
          href={item.url}
          aria-current={active ? "page" : undefined}
          aria-label={badge ? `${item.title}, ${badge} new` : undefined}
        >
          <item.icon aria-hidden />
          <span>{item.title}</span>
          {badge ? (
            <span className="ml-auto rounded-full bg-sidebar-primary px-1.5 py-0.5 text-[10px] font-semibold leading-none text-sidebar-primary-foreground group-data-[collapsible=icon]:hidden">
              {badge > 99 ? "99+" : badge}
            </span>
          ) : null}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar({
  user,
  newLeads = 0,
}: {
  user: AuthUser;
  newLeads?: number;
}) {
  const pathname = usePathname() ?? "";
  const sections = sectionsForRole(user.role);
  const showDashboard = user.role === "SUPER_ADMIN" || user.role === "PRODUCT_ADMIN";
  const homeHref = showDashboard ? "/admin" : "/admin/articles";
  const displayName = user.name?.trim() || user.email.split("@")[0];

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border/70">
      <SidebarHeader className="p-3 pb-1 group-data-[collapsible=icon]:p-2">
        <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center">
          <Link
            href={homeHref}
            aria-label={showDashboard ? "Admin dashboard" : "Articles"}
            title={showDashboard ? "Admin dashboard" : "Articles"}
            className="flex items-center rounded-xl bg-white px-2.5 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.18)] group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-0"
          >
            <Image
              src="/brand/talenta-group/horizontal.svg"
              alt="Sigma Talenta Group"
              width={1102}
              height={405}
              className="h-7 w-auto group-data-[collapsible=icon]:hidden"
            />
            <Image
              src="/brand/talenta-group/emblem.svg"
              alt=""
              aria-hidden
              width={344}
              height={247}
              className="hidden h-5 w-auto group-data-[collapsible=icon]:block"
            />
          </Link>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/90 ring-1 ring-white/15 group-data-[collapsible=icon]:hidden">
            Admin
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0">
        {showDashboard ? (
          <SidebarGroup className="p-2 pb-1 pt-2">
            <SidebarGroupContent>
              <SidebarMenu>
                <NavLink item={DASHBOARD} pathname={pathname} />
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}

        {sections.map((section) => (
          <SidebarGroup key={section.label} className="p-2 pt-1">
            <SidebarGroupLabel className="h-7 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/50">
              {section.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => (
                  <NavLink
                    key={item.url}
                    item={item}
                    pathname={pathname}
                    badge={item.url === "/admin/leads" ? newLeads : undefined}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-white/[0.08] p-3 group-data-[collapsible=icon]:p-2">
        <div className="rounded-xl bg-white/[0.05] p-2.5 ring-1 ring-white/[0.08] group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:ring-0">
          <div className="flex items-center gap-2.5 group-data-[collapsible=icon]:justify-center">
            <span
              title={displayName}
              className="grid size-9 shrink-0 place-items-center rounded-full bg-sidebar-primary font-heading text-xs font-semibold text-sidebar-primary-foreground group-data-[collapsible=icon]:size-8"
            >
              {adminInitials(user)}
            </span>
            <div className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
              <div className="truncate text-[13px] font-semibold text-white">
                {displayName}
              </div>
              <div className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-[0.1em] text-sidebar-foreground/60">
                {roleLabel(user.role)}
                {user.product ? ` · ${user.product.code}` : ""}
              </div>
            </div>
          </div>
          <form action={logout} className="mt-2.5 group-data-[collapsible=icon]:mt-2">
            <button
              type="submit"
              aria-label="Sign out"
              title="Sign out"
              className="flex h-8 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] text-xs font-medium text-sidebar-foreground/85 transition-colors hover:bg-white/10 hover:text-white group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:hover:bg-white/10"
            >
              <LogOut aria-hidden className="size-3.5" />
              <span className="group-data-[collapsible=icon]:sr-only">Sign out</span>
            </button>
          </form>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
