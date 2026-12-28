"use client";

import Link from "next/link";
import Image from "next/image";
import { BRAND_LOGO, BrandLogo } from "@/components/layout/brand-logo";
import { Suspense, useActionState, useState } from "react";
import { ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import { login, type LoginState } from "@/actions/auth";
import { LoginResetNotice } from "@/components/admin/login-reset-notice";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: LoginState = {};

const HIGHLIGHTS = [
  "Articles and insights",
  "Services and industry catalog",
  "Landing pages and SEO",
];

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="grid min-h-screen flex-1 lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-navy p-12 text-secondary-foreground lg:flex lg:flex-col lg:justify-between">
        <span
          aria-hidden
          className="hero-grid pointer-events-none absolute inset-0 opacity-60"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(220,174,47,0.22),transparent_65%)] blur-2xl"
        />

        <div className="relative">
          <span className="inline-flex rounded-xl bg-white px-2.5 py-1.5 shadow-sm">
            <Image
              src={BRAND_LOGO.horizontal}
              alt="Sigma Manpower"
              width={1100}
              height={404}
              className="h-9 w-auto"
            />
          </span>
        </div>

        <div className="relative max-w-md">
          <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
            <span aria-hidden className="h-px w-6 bg-flame/60" />
            Admin console
          </p>
          <h2 className="font-heading mt-4 text-3xl font-semibold leading-[1.15] tracking-tight text-white xl:text-4xl">
            Everything your team publishes, in one place.
          </h2>
          <p className="mt-4 text-sm leading-6 text-secondary-foreground/75">
            Draft, publish, and keep the Sigma Talenta Manpower website up
            to date.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-secondary-foreground/85">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-flame/20 text-accent">
                  <Check className="size-3" aria-hidden />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative font-mono text-xs text-secondary-foreground/45">
          Internal tool · Sigma Talenta Manpower
        </p>
      </div>

      {/* Login form */}
      <div className="relative flex items-center justify-center px-4 py-12 sm:px-8">
        <span
          aria-hidden
          className="hero-grid-light pointer-events-none absolute inset-0 opacity-50"
        />
        <ThemeToggle className="absolute right-4 top-4 sm:right-6 sm:top-6" />

        <div className="relative w-full max-w-sm">
          <BrandLogo
            alt="Sigma Manpower"
            className="h-10 w-auto lg:hidden"
          />

          <div className="mt-8 space-y-1.5 lg:mt-0">
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-secondary">
              Admin login
            </h1>
            <p className="text-sm text-muted-foreground">
              Content management for Sigma Talenta Manpower
            </p>
          </div>
          <span aria-hidden className="mt-5 block h-[3px] w-12 bg-flame" />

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
                placeholder="admin@sigma-talenta.com"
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
              variant="flame"
              disabled={pending}
              className="h-11 w-full rounded-full text-sm font-semibold"
            >
              {pending ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <Suspense fallback={null}>
            <LoginResetNotice />
          </Suspense>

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
