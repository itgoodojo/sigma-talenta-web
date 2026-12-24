"use client";

import Link from "next/link";
import { BookOpen, ExternalLink, LogOut, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout } from "@/actions/auth";
import { adminInitials, roleLabel } from "@/lib/admin";
import type { AuthUser } from "@/lib/types";

export function UserMenu({ user }: { user: AuthUser }) {
  const displayName = user.name?.trim() || user.email.split("@")[0];
  const roleText = roleLabel(user.role);
  // Avoid showing the same text twice ("Super Admin" / "Super Admin"): when the
  // name equals the role label, the second line shows the email instead.
  const subline =
    displayName.toLowerCase() === roleText.toLowerCase()
      ? user.email
      : `${roleText}${user.product ? ` · ${user.product.code}` : ""}`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account menu"
          className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-border/70 bg-muted/40 pl-1 pr-1 text-left transition-colors hover:border-brand/50 hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:h-9 sm:min-w-0 sm:justify-start sm:pr-2.5"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-heading text-xs font-semibold text-primary-foreground">
            {adminInitials(user)}
          </span>
          <span className="hidden min-w-0 leading-tight sm:block">
            <span className="block max-w-[9.5rem] truncate text-xs font-semibold text-foreground">
              {displayName}
            </span>
            <span className="block max-w-[9.5rem] truncate text-[10px] text-muted-foreground">
              {subline}
            </span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 p-1.5">
        <DropdownMenuLabel className="px-1.5 py-1.5 font-normal">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-heading text-sm font-semibold text-primary-foreground">
              {adminInitials(user)}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-foreground">
                {displayName}
              </div>
              <div className="truncate text-xs text-muted-foreground">{user.email}</div>
              <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground/80">
                {roleLabel(user.role)}
                {user.product?.name ? ` · ${user.product.name}` : ""}
              </div>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="min-h-11 gap-2.5 px-2.5 text-sm sm:min-h-10">
          <Link href="/admin/account">
            <UserRound aria-hidden className="size-4" />
            Account &amp; password
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="min-h-11 gap-2.5 px-2.5 text-sm sm:min-h-10">
          <Link href="/admin/panduan">
            <BookOpen aria-hidden className="size-4" />
            Panduan
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="min-h-11 gap-2.5 px-2.5 text-sm sm:min-h-10">
          <Link href="/en" target="_blank" rel="noreferrer">
            <ExternalLink aria-hidden className="size-4" />
            View site
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="min-h-11 gap-2.5 px-2.5 text-sm sm:min-h-10"
          onSelect={() => {
            void logout();
          }}
        >
          <LogOut aria-hidden className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
