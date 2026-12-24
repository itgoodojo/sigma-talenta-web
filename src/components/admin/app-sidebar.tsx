"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpen,
  Building2,
  Images,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Newspaper,
  Puzzle,
  ShieldCheck,
  Users,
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

/**
 * Sidebar navigation per role. SUPER_ADMIN sees everything; PRODUCT_ADMIN only
 * the sections scoped to their own brand.
 */
function sectionsForRole(role: AuthUser["role"]): NavSection[] {
  const isSuper = role === "SUPER_ADMIN";
  const sections: NavSection[] = [
    {
      label: "Overview",
      items: [{ title: "Dashboard", url: "/admin", icon: LayoutDashboard }],
    },
    {
      label: "Portal",
      items: [
        { title: "Articles", url: "/admin/articles", icon: Newspaper },
        { title: "Brands", url: "/admin/chapters", icon: Puzzle },
        { title: "Clients", url: "/admin/clients", icon: Building2 },
        ...(isSuper
          ? [{ title: "Team", url: "/admin/team", icon: Users }]
          : []),
      ],
    },
    {
      label: "Inbox",
      items: [{ title: "Leads", url: "/admin/leads", icon: Mail }],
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
          ? [{ title: "Admins", url: "/admin/users", icon: ShieldCheck }]
          : []),
        { title: "Change password", url: "/admin/account/password", icon: KeyRound },
      ],
    },
    {
      label: "Bantuan",
      items: [{ title: "Panduan", url: "/admin/panduan", icon: BookOpen }],
    },
  ];
  return sections;
}

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active =
    item.url === "/admin" ? pathname === "/admin" : pathname.startsWith(item.url);
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={active}
        tooltip={item.title}
        className="rounded-lg"
      >
        <Link href={item.url} aria-current={active ? "page" : undefined}>
          <item.icon />
          <span>{item.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar({ user }: { user: AuthUser }) {
  const pathname = usePathname();
  const sections = sectionsForRole(user.role);
  const displayName = user.name?.trim() || user.email.split("@")[0];

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center justify-between gap-2 px-1 py-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <Link
            href="/admin"
            className="rounded-lg"
            aria-label="Admin dashboard"
            title="Admin dashboard"
          >
            <span className="inline-flex items-center gap-2 font-heading leading-none">
              <Image
                src="/brand/talenta-group/emblem-dark.svg"
                alt=""
                width={344}
                height={247}
                className="h-7 w-auto shrink-0 group-data-[collapsible=icon]:h-5"
              />
              <span className="flex flex-col gap-[0.22em] group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-semibold text-white">SIGMA</span>
                <span className="text-[0.5rem] font-medium uppercase tracking-[0.22em] text-brand-light">
                  TALENTA GROUP
                </span>
              </span>
            </span>
          </Link>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/80 ring-1 ring-white/10 group-data-[collapsible=icon]:hidden">
            Admin
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {sections.map((section) => (
          <SidebarGroup key={section.label}>
            <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {section.items.map((item) => (
                  <NavLink key={item.url} item={item} pathname={pathname} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <div className="rounded-xl bg-white/[0.06] p-3 ring-1 ring-white/10 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:ring-0">
          <div className="flex items-center gap-2.5 group-data-[collapsible=icon]:justify-center">
            <span
              className="grid size-9 shrink-0 place-items-center rounded-full bg-sidebar-primary font-heading text-xs font-semibold text-sidebar-primary-foreground group-data-[collapsible=icon]:size-8"
              title={displayName}
            >
              {adminInitials(user)}
            </span>
            <div className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
              <div className="truncate text-sm font-medium text-white">{displayName}</div>
              <div className="truncate text-xs text-sidebar-foreground/70">
                {user.email}
              </div>
              <div className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-[0.1em] text-sidebar-foreground/65">
                {roleLabel(user.role)}
                {user.product?.code ? ` · ${user.product.code}` : ""}
              </div>
            </div>
          </div>
          <form action={logout} className="mt-3 group-data-[collapsible=icon]:mt-2">
            <button
              type="submit"
              aria-label="Sign out"
              title="Sign out"
              className="flex h-9 w-full items-center justify-center gap-2 rounded-full border border-white/15 text-xs font-medium text-sidebar-foreground/85 transition-colors hover:bg-white/10 hover:text-white group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0"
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
