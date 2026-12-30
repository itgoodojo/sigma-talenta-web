import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { adminInitials, formatDateTime, userRoleLabel } from "@/lib/admin";
import { brandLabel } from "@/lib/product-brand";
import type { AdminUser } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { IconActionLink } from "@/components/admin/icon-action-link";
import { ResetLinkButton } from "@/components/admin/reset-link-button";
import { UserStatusButton } from "@/components/admin/user-status-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { NativeSelect } from "@/components/admin/form-controls";
import { SimplePagination } from "@/components/admin/simple-pagination";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = {
  title: "Users",
};

const PAGE_SIZE = 10;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    saved?: string;
    q?: string;
    role?: string;
    status?: string;
  }>;
}) {
  const session = await getSession();
  if (session?.role !== "SUPER_ADMIN") notFound();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (sp.q) query.set("search", sp.q);
  if (sp.role) query.set("role", sp.role);
  if (sp.status) query.set("status", sp.status);
  const { items: users, meta } = await apiFetchList<AdminUser>(
    `/admin/users?${query.toString()}`,
  );
  const totalPages = meta?.totalPages ?? 1;

  const hasFilters = Boolean(sp.q || sp.role || sp.status);
  const newBtn = (
    <Button asChild size="sm" className="h-9 rounded-full px-4">
      <Link href="/admin/users/new">
        <Plus aria-hidden className="size-4" />
        New user
      </Link>
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="Users"
        description="User accounts for this console. Super admins manage everything; brand admins manage their brand; editors review & publish articles; authors write and submit drafts."
        action={newBtn}
      />

      {sp.saved === "status" ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          User status updated.
        </p>
      ) : sp.saved === "1" ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Saved. The user list has been updated.
        </p>
      ) : null}

      <form method="get" className="mt-5 flex flex-wrap items-end gap-2">
        <Input
          name="q"
          defaultValue={sp.q}
          placeholder="Search name or email"
          aria-label="Search users"
          className="h-9 w-full max-w-xs rounded-lg"
        />
        <NativeSelect
          name="role"
          defaultValue={sp.role ?? ""}
          aria-label="Filter by role"
          className="h-9 w-auto"
        >
          <option value="">All roles</option>
          <option value="SUPER_ADMIN">Super admin</option>
          <option value="PRODUCT_ADMIN">Brand admin</option>
          <option value="EDITOR">Editor</option>
          <option value="AUTHOR">Author</option>
        </NativeSelect>
        <NativeSelect
          name="status"
          defaultValue={sp.status ?? ""}
          aria-label="Filter by status"
          className="h-9 w-auto"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="DISABLED">Disabled</option>
        </NativeSelect>
        <Button type="submit" variant="outline" size="sm" className="h-9 rounded-full px-4">
          Filter
        </Button>
        {hasFilters ? (
          <Button asChild variant="ghost" size="sm" className="h-9 rounded-full px-3">
            <Link href="/admin/users">Reset</Link>
          </Button>
        ) : null}
      </form>

      {users.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title={hasFilters ? "No users match these filters" : "No users yet"}
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "Create the first user account."
            }
            action={hasFilters ? undefined : newBtn}
          />
        </div>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Brand</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last login</TableHead>
                  <TableHead className="w-[1%] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                  const isSelf = user.id === session.id;
                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-heading text-xs font-semibold text-primary-foreground">
                            {adminInitials(user)}
                          </span>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/users/${user.id}`}
                              className="block truncate font-medium transition-colors hover:text-primary"
                            >
                              {user.name}
                              {isSelf ? (
                                <span className="ml-2 text-xs font-normal text-muted-foreground">
                                  (you)
                                </span>
                              ) : null}
                            </Link>
                            <span className="block truncate text-xs text-muted-foreground">
                              {user.email}
                            </span>
                            {user.mustChangePassword ? (
                              <span className="mt-0.5 block text-[11px] font-medium text-amber-700 dark:text-amber-300">
                                Must change password
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <span className="inline-flex h-5 items-center rounded-full bg-muted px-2 text-[11px] font-semibold uppercase tracking-wide text-foreground/75">
                          {userRoleLabel(user.role)}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-foreground/75">
                        {user.product ? brandLabel(user.product) : "—"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={user.status} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatDateTime(user.lastLoginAt)}
                      </TableCell>
                      <TableCell className="w-[1%] whitespace-nowrap text-right">
                        <div className="flex flex-nowrap items-center justify-end gap-1.5">
                          <IconActionLink
                            href={`/admin/users/${user.id}`}
                            label="Edit user"
                            ariaLabel={`Edit ${user.name}`}
                            icon={<Pencil aria-hidden className="size-3.5" />}
                          />
                          <ResetLinkButton
                            userId={user.id}
                            userName={user.name}
                            iconOnly
                          />
                          <UserStatusButton
                            user={user}
                            isSelf={isSelf}
                            iconOnly
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <SimplePagination
            page={page}
            totalPages={totalPages}
            total={meta?.total}
            basePath="/admin/users"
            params={{ q: sp.q, role: sp.role, status: sp.status }}
          />
        </>
      )}
    </div>
  );
}
