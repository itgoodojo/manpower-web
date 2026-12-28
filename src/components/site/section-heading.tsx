import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeading({
  title,
  lead,
  action,
}: {
  title: string;
  lead?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h2 className="text-balance font-heading text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h2>
        {lead ? (
          <p className="mt-3 max-w-[62ch] text-base leading-7 text-muted-foreground">
            {lead}
          </p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
        >
          {action.label}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      ) : null}
    </div>
  );
}
