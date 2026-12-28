import Link from "next/link";
import type { Industry } from "@/lib/types";
import { localePath, type Locale } from "@/i18n/config";

const itemClass =
  "flex shrink-0 items-center gap-8 whitespace-nowrap pr-8 font-heading text-lg font-semibold uppercase tracking-wide";
const linkClass =
  "rounded-sm transition-colors hover:text-white/80 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-navy";

export function SectorMarquee({
  industries,
  locale,
}: {
  industries: Industry[];
  locale: Locale;
}) {
  if (industries.length === 0) return null;

  return (
    <div className="border-b-2 border-foreground/90 bg-navy text-white">
      <div className="marquee-viewport overflow-hidden py-3.5">
        <div className="marquee-track">
          <ul className="flex shrink-0 items-center">
            {industries.map((industry) => (
              <li key={industry.id} className={itemClass}>
                <Link
                  href={localePath(locale, `/industries/${industry.slug}`)}
                  className={linkClass}
                >
                  {industry.name}
                </Link>
                <span aria-hidden className="size-2 bg-flame" />
              </li>
            ))}
          </ul>
          <div aria-hidden="true" className="flex shrink-0 items-center">
            {industries.map((industry) => (
              <span key={`clone-${industry.id}`} className={itemClass}>
                {industry.name}
                <span aria-hidden className="size-2 bg-flame" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
