import Image from "next/image";
import Link from "next/link";
import { CircleAlert, Clock } from "lucide-react";
import { submitPasswordReset } from "@/actions/password";
import { ResetPasswordForm } from "@/components/admin/reset-password-form";
import { Button } from "@/components/ui/button";
import { API_URL, PRODUCT_CODE } from "@/lib/env";
import { formatDateTime } from "@/lib/admin";
import { ThemeToggle } from "@/components/theme-toggle";

interface ResetTokenInfo {
  valid: boolean;
  expiresAt?: string;
}

async function validateResetToken(token: string): Promise<ResetTokenInfo> {
  try {
    const res = await fetch(
      `${API_URL}/api/auth/reset-password/${encodeURIComponent(token)}`,
      {
        headers: { "X-Product": PRODUCT_CODE },
        cache: "no-store",
      },
    );
    if (!res.ok) return { valid: false };
    const body = (await res.json()) as { data?: { valid: boolean; expiresAt: string } };
    return { valid: true, expiresAt: body.data?.expiresAt };
  } catch {
    return { valid: false };
  }
}

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const info = await validateResetToken(token);

  return (
    <div className="relative flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <ThemeToggle label="Toggle light / dark mode" />
      </div>
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(16,42,76,0.04)] sm:p-8">
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-2"
          aria-label="Admin sign in"
        >
          <Image
            src="/brand/talenta-group/emblem.svg"
            alt=""
            width={344}
            height={247}
            className="h-8 w-auto dark:hidden"
          />
          <Image
            src="/brand/talenta-group/emblem-dark.svg"
            alt=""
            width={344}
            height={247}
            className="hidden h-8 w-auto dark:block"
          />
          <span className="flex flex-col gap-[0.2em] font-heading leading-none">
            <span className="text-sm font-semibold text-foreground">SIGMA</span>
            <span className="text-[0.5rem] font-medium uppercase tracking-[0.22em] text-brand-deep">
              TALENTA GROUP
            </span>
          </span>
        </Link>

        <div className="mt-6">
          {info.valid ? (
            <>
              {info.expiresAt ? (
                <p className="mb-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock aria-hidden className="size-3.5" />
                  Link valid until {formatDateTime(info.expiresAt)}
                </p>
              ) : null}
              <ResetPasswordForm action={submitPasswordReset.bind(null, token)} />
            </>
          ) : (
            <div className="space-y-5 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-destructive/10 text-destructive">
                <CircleAlert aria-hidden className="size-6" />
              </span>
              <div>
                <h1 className="font-heading text-2xl font-semibold tracking-tight text-secondary">
                  This link is invalid or expired
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Reset links are single-use and expire after 24 hours. Ask a
                  super admin to generate a new reset link for you.
                </p>
              </div>
              <Button asChild variant="outline" className="h-10 rounded-full px-6">
                <Link href="/admin/login">Back to sign in</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
