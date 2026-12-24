import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckCircle2, KeyRound, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { adminInitials, formatDateTime, roleLabel } from "@/lib/admin";
import { PageHeader } from "@/components/page-header";
import { ChangePasswordForm } from "@/components/admin/change-password-form";

export const metadata: Metadata = {
  title: "Account",
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ first?: string; force?: string; saved?: string }>;
}) {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  const sp = await searchParams;
  const force = sp.force === "1" || user.mustChangePassword;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Account"
        description="Your admin identity and password."
      />

      {sp.saved === "1" ? (
        <p
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
          Password updated. Your other sessions have been signed out.
        </p>
      ) : null}

      {force ? (
        <p
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-600/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
        >
          <KeyRound aria-hidden className="mt-0.5 size-4 shrink-0" />
          {sp.first === "1"
            ? "Welcome! You are signed in with an initial password. Choose a new password to secure your account and continue."
            : "You must set a new password before continuing to the rest of the admin console."}
        </p>
      ) : null}

      <section className="rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(18,51,44,0.04)] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary font-heading text-lg font-semibold text-primary-foreground">
              {adminInitials(user)}
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-heading text-xl font-semibold text-secondary">
                {user.name?.trim() || user.email.split("@")[0]}
              </h2>
              <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-accent-foreground ring-1 ring-inset ring-border">
                  <ShieldCheck aria-hidden className="size-3.5 shrink-0" />
                  {roleLabel(user.role)}
                </span>
                {user.product ? (
                  <span className="inline-block max-w-full truncate rounded-full bg-muted px-2.5 py-1 text-muted-foreground ring-1 ring-inset ring-border">
                    {user.product.code} · {user.product.name}
                  </span>
                ) : (
                  <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground ring-1 ring-inset ring-border">
                    All brands
                  </span>
                )}
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground sm:shrink-0 sm:text-right">
            Last sign-in
            <span className="mt-0.5 block font-medium tabular-nums text-foreground">
              {formatDateTime(user.lastLoginAt)}
            </span>
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(18,51,44,0.04)] sm:p-6">
        <ChangePasswordForm />
      </section>
    </div>
  );
}
