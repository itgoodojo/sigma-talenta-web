"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import { login, type LoginState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/theme-toggle";

const initialState: LoginState = {};

const HIGHLIGHTS = [
  "Three specialist brands. One company.",
  "Contact leads inbox",
  "Media library",
];

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="grid min-h-screen flex-1 lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-deep p-12 text-secondary-foreground lg:flex lg:flex-col lg:justify-between">
        <span
          aria-hidden
          className="hero-grid pointer-events-none absolute inset-0 opacity-60"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(159,216,192,0.2),transparent_65%)] blur-2xl"
        />

        <div className="relative">
          <Image
            src="/brand/talenta-group/stacked-dark.svg"
            alt="Sigma Talenta Group"
            width={1090}
            height={862}
            className="h-16 w-auto"
          />
        </div>

        <div className="relative max-w-md">
          <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-light">
            <span aria-hidden className="h-px w-6 bg-brand-light/60" />
            Admin console
          </p>
          <h2 className="mt-4 font-heading text-3xl font-semibold leading-[1.15] tracking-tight text-white xl:text-4xl">
            The company portal, in one place.
          </h2>
          <p className="mt-4 text-sm leading-6 text-secondary-foreground/75">
            Manage the three brands, read contact leads, and keep the
            sigma-talenta.com portal up to date.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-secondary-foreground/85">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand/25 text-brand-light">
                  <Check className="size-3" aria-hidden />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative font-mono text-xs text-secondary-foreground/60">
          Internal tool · Sigma Talenta Group
        </p>
      </div>

      {/* Login form */}
      <div className="relative flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
          <ThemeToggle label="Toggle light / dark mode" />
        </div>
        <span
          aria-hidden
          className="hero-grid-light pointer-events-none absolute inset-0 opacity-50"
        />

        <div className="relative w-full max-w-sm">
          <span className="font-heading text-2xl leading-none tracking-[-0.02em] text-ink lg:hidden">
            <span className="font-semibold">SIGMA</span>{" "}
            <span className="font-normal text-brand-deep">TALENTA</span>
          </span>

          <div className="mt-8 space-y-1.5 lg:mt-0">
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-secondary">
              Admin login
            </h1>
            <p className="text-sm text-muted-foreground">
              Portal management for Sigma Talenta Group
            </p>
          </div>
          <span aria-hidden className="mt-5 block h-[3px] w-12 bg-brand" />

          <form action={formAction} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
                className="h-10 rounded-lg"
                placeholder="admin-main@sigma-talenta.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  className="h-10 rounded-lg pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden className="size-4" />
                  ) : (
                    <Eye aria-hidden className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {state.error && (
              <p
                role="alert"
                className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {state.error}
              </p>
            )}

            <Button
              type="submit"
              variant="brand"
              disabled={pending}
              className="h-11 w-full rounded-full text-sm font-semibold"
            >
              {pending ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <Link
            href="/en"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" /> Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
