import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CircleHelp,
  Clock,
  Factory,
  FileText,
  Images,
  PanelsTopLeft,
  Users,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { apiFetch, apiFetchList } from "@/lib/api";
import type { AdminStats, AuditLogEntry } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { ActionBadge } from "@/components/admin/action-badge";

export const metadata: Metadata = {
  title: "Dashboard",
};

function roleLabel(role?: string) {
  if (!role) return "";
  const words = role.toLowerCase().replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatWhen(value: string): string {
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminDashboard() {
  const user = await getSession();
  const firstName =
    user?.name?.trim().split(/\s+/)[0] ??
    user?.email?.split("@")[0] ??
    "there";

  const [statsResult, activityResult] = await Promise.allSettled([
    apiFetch<AdminStats>("/admin/stats"),
    apiFetchList<AuditLogEntry>("/admin/audit-logs?limit=5"),
  ]);
  const stats = statsResult.status === "fulfilled" ? statsResult.value : null;
  const activity =
    activityResult.status === "fulfilled" ? activityResult.value.items : null;

  const tiles = [
    {
      title: "Articles",
      value: stats ? stats.articles.total : null,
      sub: stats
        ? `${stats.articles.PUBLISHED} published · ${stats.articles.DRAFT} draft`
        : "Unavailable",
      href: "/admin/articles",
      icon: FileText,
    },
    {
      title: "Pages",
      value: stats ? stats.pages : null,
      sub: "Landing pages",
      href: "/admin/pages",
      icon: PanelsTopLeft,
    },
    {
      title: "Services",
      value: stats ? stats.services : null,
      sub: "Service catalog",
      href: "/admin/services",
      icon: Briefcase,
    },
    {
      title: "Industries",
      value: stats ? stats.industries : null,
      sub: "Sectors served",
      href: "/admin/industries",
      icon: Factory,
    },
    {
      title: "FAQs",
      value: stats ? stats.faqs : null,
      sub: "Questions & answers",
      href: "/admin/faqs",
      icon: CircleHelp,
    },
    {
      title: "Media",
      value: stats ? stats.media.total : null,
      sub: stats ? formatBytes(stats.media.bytes) : "Unavailable",
      href: "/admin/media",
      icon: Images,
    },
    ...(user?.role === "SUPER_ADMIN"
      ? [
          {
            title: "Users",
            value: stats ? stats.admins : null,
            sub: "Console accounts",
            href: "/admin/admins",
            icon: Users,
          },
        ]
      : []),
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description={`Signed in as ${user?.email}${user?.role ? ` · ${roleLabel(user.role)}` : ""}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="sm" className="h-9 rounded-full px-4">
              <Link href="/admin/articles/new">New article</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 rounded-full px-4"
            >
              <Link href="/admin/services/new">New service</Link>
            </Button>
          </div>
        }
      />

      {!stats && (
        <p
          role="status"
          className="mt-6 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          Summary counts could not be loaded. The modules below still work.
        </p>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((tile) => (
          <Link
            key={tile.href}
            href={tile.href}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(16,42,76,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_12px_24px_-16px_rgba(16,42,76,0.25)]"
          >
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-0.5 bg-flame/80"
            />
            <div className="flex items-center justify-between">
              <span className="grid size-9 place-items-center rounded-xl bg-accent text-primary">
                <tile.icon aria-hidden className="size-4" />
              </span>
              <ArrowRight
                aria-hidden
                className="size-4 text-muted-foreground/60 transition-all group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </div>
            <div className="mt-3 font-heading text-2xl font-semibold tabular-nums text-secondary">
              {tile.value !== null ? tile.value : "—"}
            </div>
            <div className="mt-0.5 text-sm font-medium text-foreground">
              {tile.title}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">{tile.sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(16,42,76,0.04)]">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-base font-semibold text-secondary">
              Recent activity
            </h2>
            <Link
              href="/admin/activity"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View all
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          </div>
          {activity === null ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Activity could not be loaded.
            </p>
          ) : activity.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No activity recorded yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border/70">
              {activity.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm"
                >
                  <ActionBadge action={entry.action} />
                  <span className="min-w-0 flex-1 truncate text-foreground">
                    {entry.user?.name ?? "System"}
                    <span className="text-muted-foreground"> · {entry.entity}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock aria-hidden className="size-3" />
                    {formatWhen(entry.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(16,42,76,0.04)]">
          <h2 className="font-heading text-base font-semibold text-secondary">
            Quick actions
          </h2>
          <div className="mt-3 grid gap-2">
            {[
              { href: "/admin/articles/new", label: "Write an article" },
              { href: "/admin/services/new", label: "Add a service" },
              { href: "/admin/faqs/new", label: "Add an FAQ" },
              { href: "/admin/media", label: "Upload media" },
              { href: "/admin/panduan", label: "Baca panduan" },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center justify-between rounded-xl border border-border/70 px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent/50 hover:bg-muted/40"
              >
                {action.label}
                <ArrowRight
                  aria-hidden
                  className="size-4 text-muted-foreground"
                />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
