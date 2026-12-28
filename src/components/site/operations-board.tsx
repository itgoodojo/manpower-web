import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { ENGAGEMENT_MODELS } from "@/lib/manpower-services";

export function OperationsBoard({
  dict,
  locale,
  linkedSlugs,
}: {
  dict: Dictionary;
  locale: Locale;
  linkedSlugs?: Set<string>;
}) {
  const steps = dict.home.boardSteps;

  return (
    <div className="border-2 border-foreground bg-card shadow-[6px_6px_0_0_var(--flame)]">
      <div className="bg-navy px-4 py-3 text-white">
        <p className="font-heading text-base font-semibold">
          {dict.home.boardTitle}
        </p>
      </div>

      <ul>
        {dict.home.models.map((model, index) => {
          const meta = ENGAGEMENT_MODELS[index];
          const linked = linkedSlugs?.has(meta.slug) ?? true;
          const body = (
            <span className="grid w-full grid-cols-1 gap-1.5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-3">
              <span className="text-[15px] font-semibold leading-5">
                {model.title}
              </span>
              <span className="justify-self-start border border-foreground/40 px-2 py-1 font-mono text-[11px] uppercase leading-none tracking-[0.04em] sm:justify-self-auto">
                {model.tag}
              </span>
            </span>
          );

          return (
            <li
              key={model.title}
              className="border-b border-border last:border-b-0"
            >
              {linked ? (
                <Link
                  href={localePath(locale, `/services/${meta.slug}`)}
                  className="flex min-h-[56px] items-center px-4 py-3 transition-colors hover:bg-flame-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  {body}
                </Link>
              ) : (
                <div className="flex min-h-[56px] items-center px-4 py-3">
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-2 border-t-2 border-foreground bg-flame-soft px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4">
        <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-foreground/70">
          {dict.home.boardFlowLabel}
        </p>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] tracking-[0.04em] text-foreground">
          {steps.map((step, index) => (
            <li key={step} className="flex items-center gap-2">
              {index > 0 ? (
                <span aria-hidden className="text-accent">
                  →
                </span>
              ) : null}
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
