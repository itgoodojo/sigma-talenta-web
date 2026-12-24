"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";

/**
 * Blocks the admin console until an account flagged with mustChangePassword
 * sets a new password on /admin/account.
 */
export function ForcePasswordChange({ mustChange }: { mustChange: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const shouldRedirect = mustChange && pathname !== "/admin/account";

  useEffect(() => {
    if (shouldRedirect) router.replace("/admin/account?force=1");
  }, [shouldRedirect, router]);

  if (!shouldRedirect) return null;

  return (
    <div
      role="alert"
      className="fixed inset-0 z-50 grid place-items-center bg-background/95 p-6 backdrop-blur-sm"
    >
      <div className="flex max-w-sm flex-col items-center gap-3 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
          <KeyRound aria-hidden className="size-5" />
        </span>
        <p className="font-heading text-lg font-semibold text-secondary">
          Password change required
        </p>
        <p className="text-sm leading-6 text-muted-foreground">
          Taking you to Account settings to set a new password…
        </p>
      </div>
    </div>
  );
}
