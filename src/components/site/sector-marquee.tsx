import type { Industry } from "@/lib/types";

export function SectorMarquee({ industries }: { industries: Industry[] }) {
  if (industries.length === 0) return null;

  return (
    <div className="marquee overflow-hidden border-y-2 border-foreground/90 bg-navy py-3 text-white">
      <div className="marquee-track">
        {[0, 1].map((pass) => (
          <div
            key={pass}
            aria-hidden={pass === 1 ? true : undefined}
            className="flex shrink-0 items-center gap-8 pr-8"
          >
            {industries.map((industry) => (
              <span
                key={`${pass}-${industry.id}`}
                className="flex shrink-0 items-center gap-8 whitespace-nowrap font-heading text-lg font-semibold uppercase tracking-wide"
              >
                {industry.name}
                <span aria-hidden className="size-2 bg-flame" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
