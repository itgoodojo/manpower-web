import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { KeyRound, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { adminInitials, roleLabel } from "@/lib/admin";
import { PageHeader } from "@/components/page-header";
import { PasswordForm, ProfileForm } from "@/components/admin/account-forms";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Account",
};

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ force?: string }>;
}) {
  const user = await getSession();
  if (!user) redirect("/admin/login");

  const params = await searchParams;
  const force = params.force === "1" || user.mustChangePassword;

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Account"
        description="Your admin identity, display name and password."
      />

      {force && (
        <p
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm leading-6 text-amber-900 dark:text-amber-200"
        >
          <KeyRound aria-hidden className="mt-1 size-4 shrink-0" />
          <span>
            You must set a new password before continuing to the rest of the
            admin console.
          </span>
        </p>
      )}

      <section className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(16,42,76,0.04)] sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary font-heading text-lg font-semibold text-primary-foreground">
              {adminInitials(user)}
            </span>
            <div className="min-w-0">
              <h2 className="font-heading truncate text-xl font-semibold text-secondary">
                {user.name?.trim() || user.email.split("@")[0]}
              </h2>
              <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              <div className="mt-2 flex max-w-full flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em]">
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-accent-foreground ring-1 ring-inset ring-border">
                  <ShieldCheck aria-hidden className="size-3.5 shrink-0" />
                  {roleLabel(user.role)}
                </span>
                {user.product ? (
                  <span className="inline-block max-w-full truncate rounded-full bg-muted px-2.5 py-1 text-muted-foreground ring-1 ring-inset ring-border">
                    {user.product.code} · {user.product.name}
                  </span>
                ) : (
                  <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground ring-1 ring-inset ring-border">
                    All products
                  </span>
                )}
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground lg:shrink-0 lg:text-right">
            Last sign-in
            <span className="mt-0.5 block font-medium tabular-nums text-foreground">
              {formatDateTime(user.lastLoginAt)}
            </span>
          </p>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>
              How your name appears inside the admin console.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm user={user} />
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Change password</CardTitle>
            <CardDescription>
              Update the password you use to sign in to the admin console.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PasswordForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
