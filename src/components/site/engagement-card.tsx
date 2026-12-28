import Link from "next/link";
import {
  ArrowRight,
  FileCheck2,
  UserSearch,
  UsersRound,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import type { Service } from "@/lib/types";
import { cn } from "@/lib/utils";
import { localePath, type Locale } from "@/i18n/config";
import {
  engagementTypeForSlug,
  type EngagementType,
} from "@/lib/manpower-services";

const TYPE_ICON: Record<EngagementType, LucideIcon> = {
  project: UsersRound,
  permanent: UserSearch,
  compliance: FileCheck2,
  process: Workflow,
};

export function EngagementCard({
  service,
  locale,
  typeLabels,
  laneLabels,
  fallbackSummary,
  viewLabel,
  compact = false,
}: {
  service: Service;
  locale: Locale;
  typeLabels: Record<EngagementType, string>;
  laneLabels: Record<EngagementType, string>;
  fallbackSummary: string;
  viewLabel: string;
  compact?: boolean;
}) {
  const type = engagementTypeForSlug(service.slug);
  const typeLabel = type ? typeLabels[type] : null;
  const lane = type ? laneLabels[type] : null;
  const Icon = type ? TYPE_ICON[type] : null;

  return (
    <article
      className={cn(
        "relative flex h-full flex-col border-2 border-foreground/90 bg-card",
        compact ? "p-5 pt-6" : "p-6 pt-7",
      )}
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-flame" />

      <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        {typeLabel && Icon ? (
          <span className="inline-flex items-center gap-2">
            <Icon
              aria-hidden
              strokeWidth={1.75}
              className="size-[18px] text-accent"
            />
            <span className="border border-foreground/40 px-2 py-1 font-mono text-[11px] uppercase leading-none tracking-[0.04em]">
              {typeLabel}
            </span>
          </span>
        ) : null}
        {lane ? (
          <span className="font-mono text-[11px] leading-5 text-muted-foreground">
            {lane}
          </span>
        ) : null}
      </div>

      <h3
        className={cn(
          "mt-3 font-heading font-semibold tracking-tight",
          compact ? "text-lg leading-6" : "text-xl leading-7",
        )}
      >
        {service.title}
      </h3>

      <p
        className={cn(
          "mt-2 text-[15px] leading-6 text-muted-foreground",
          compact && "line-clamp-2",
        )}
      >
        {service.shortDescription ?? fallbackSummary}
      </p>

      <div className="mt-auto pt-5">
        <Link
          href={localePath(locale, `/services/${service.slug}`)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          {viewLabel}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </article>
  );
}
