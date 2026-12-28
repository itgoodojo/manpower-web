import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ArrowLeft, KeyRound } from "lucide-react";
import { API_URL } from "@/lib/env";
import { ResetPasswordForm } from "@/components/admin/reset-password-form";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata: Metadata = {
  title: "Reset password",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const token = (await searchParams).token ?? "";

  let valid = false;
  let expiresAt: string | null = null;
  let invalidMessage = "";

  if (!token) {
    invalidMessage = "This reset link is missing its token.";
  } else {
    const res = await fetch(
      `${API_URL}/api/auth/reset-password/${encodeURIComponent(token)}`,
      { cache: "no-store" },
    );
    const body = (await res.json().catch(() => null)) as
      | { success?: boolean; data?: { expiresAt?: string } }
      | null;
    if (res.ok && body?.success) {
      valid = true;
      expiresAt = body.data?.expiresAt ?? null;
    } else {
      invalidMessage =
        res.status === 429
          ? "Too many attempts. Please try again later."
          : "This reset link is invalid or has expired. Ask a SUPER_ADMIN for a new link.";
    }
  }

  return (
    <div className="relative flex min-h-screen flex-1 items-center justify-center px-4 py-12 sm:px-8">
      <span
        aria-hidden
        className="hero-grid-light pointer-events-none absolute inset-0 opacity-50"
      />
      <ThemeToggle className="absolute right-4 top-4 sm:right-6 sm:top-6" />

      <div className="relative w-full max-w-sm">
        <BrandLogo alt="Sigma Manpower" className="h-10 w-auto" />

        <div className="mt-8 space-y-1.5">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-secondary">
            Reset admin password
          </h1>
          <p className="text-sm text-muted-foreground">
            Set a new password using the one-time link from your SUPER_ADMIN.
          </p>
        </div>
        <span aria-hidden className="mt-5 block h-[3px] w-12 bg-flame" />

        {valid ? (
          <>
            <p className="mt-5 flex items-start gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs leading-5 text-muted-foreground">
              <KeyRound aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>
                This link works once
                {expiresAt
                  ? ` and expires ${new Date(expiresAt).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}`
                  : ""}
                . After saving, sign in again with your new password.
              </span>
            </p>
            <ResetPasswordForm token={token} />
          </>
        ) : (
          <div className="mt-6 space-y-4">
            <p
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            >
              {invalidMessage}
            </p>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="size-4" /> Back to sign in
            </Link>
          </div>
        )}

        {valid ? (
          <Link
            href="/admin/login"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" /> Back to sign in
          </Link>
        ) : null}
      </div>
    </div>
  );
}
