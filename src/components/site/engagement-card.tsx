import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Service } from "@/lib/types";
import { localePath, type Locale } from "@/i18n/config";
import { engagementTypeForSlug } from "@/lib/manpower-services";

export function EngagementCard({
  service,
  locale,
  typeLabels,
  bpoLane,
  fallbackSummary,
  viewLabel,
}: {
  service: Service;
  locale: Locale;
  typeLabels: Record<string, string>;
  bpoLane: string;
  fallbackSummary: string;
  viewLabel: string;
}) {
  const type = engagementTypeForSlug(service.slug);
  const typeLabel = type ? typeLabels[type] : null;
  const isBpo = type === "process";

  return (
    <article className="relative flex h-full flex-col border-2 border-foreground/90 bg-card p-6 pt-7">
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-flame" />
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-heading text-xl font-semibold leading-7">
          {service.title}
        </h3>
        {typeLabel ? (
          <span className="shrink-0 border border-foreground/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]">
            {typeLabel}
          </span>
        ) : null}
      </div>
      {isBpo ? (
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
          {bpoLane}
        </p>
      ) : null}
      <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
        {service.shortDescription ?? fallbackSummary}
      </p>
      <Link
        href={localePath(locale, `/services/${service.slug}`)}
        className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-accent hover:underline"
      >
        {viewLabel}
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    </article>
  );
}
