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
    <div className="border-2 border-foreground bg-card shadow-[8px_8px_0_0_var(--flame)]">
      <div className="bg-navy px-4 py-3 text-white">
        <p className="font-heading text-base font-semibold">
          {dict.home.boardTitle}
        </p>
      </div>
      <div className="hidden grid-cols-[1fr_auto] gap-3 border-b border-border bg-muted px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:grid">
        <span>{dict.home.boardEngagement}</span>
        <span>{dict.home.boardType}</span>
      </div>
      <ul>
        {dict.home.models.map((model, index) => {
          const meta = ENGAGEMENT_MODELS[index];
          const body = (
            <span className="grid grid-cols-[1fr_auto] items-center gap-3">
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-5">
                  {model.title}
                </span>
                {meta.bpo ? (
                  <span className="mt-2 flex flex-wrap gap-1.5">
                    {dict.home.bpoChips.map((chip) => (
                      <span
                        key={chip}
                        className="border border-accent/40 bg-background px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-accent"
                      >
                        {chip}
                      </span>
                    ))}
                  </span>
                ) : null}
              </span>
              <span className="border border-foreground/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]">
                {model.tag}
              </span>
            </span>
          );

          const linked = linkedSlugs?.has(meta.slug) ?? true;

          return (
            <li key={model.title} className="border-b border-border last:border-b-0">
              {linked ? (
                <Link
                  href={localePath(locale, `/services/${meta.slug}`)}
                  className="block px-4 py-3.5 transition-colors hover:bg-flame-soft"
                >
                  {body}
                </Link>
              ) : (
                <div className="px-4 py-3.5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="border-t-2 border-foreground bg-flame-soft px-4 py-3">
        <ol
          aria-label={dict.home.boardFlowLabel}
          className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-[0.1em] text-foreground"
        >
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
