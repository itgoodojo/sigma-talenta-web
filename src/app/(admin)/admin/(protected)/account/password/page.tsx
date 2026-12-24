import type { Metadata } from "next";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { getSession } from "@/lib/auth";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Change password",
};

export default async function AccountPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; first?: string }>;
}) {
  const user = await getSession();
  const sp = await searchParams;

  return (
    <AdminFormShell title="Change password" backHref="/admin">
      <div className="space-y-5">
        {sp.saved === "1" ? (
          <p
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700"
          >
            <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
            Password updated. Your other sessions have been signed out.
          </p>
        ) : null}

        {user?.mustChangePassword ? (
          <p className="flex items-start gap-2.5 rounded-xl border border-amber-600/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-800">
            <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {sp.first === "1"
              ? "Welcome! You are signed in with an initial password. Choose a new password to secure your account."
              : "You are still using an initial password. Change it to keep your account secure."}
          </p>
        ) : null}

        <ChangePasswordForm />
      </div>
    </AdminFormShell>
  );
}
