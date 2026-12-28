import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import type { Industry } from "@/lib/types";

type TagItem = { label: string; href?: string };
type GroupTone = "link" | "neutral" | "accent";

const chipBase = "inline-flex items-center gap-1.5 border px-3 py-1.5 text-sm leading-5";
const chipTone: Record<GroupTone, string> = {
  neutral: "border-foreground/40 bg-card text-foreground",
  accent:
    "border-accent/40 bg-flame-soft text-[color-mix(in_srgb,var(--accent)_74%,var(--foreground)_26%)]",
  link: "border-foreground/40 bg-card text-foreground transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
};

export function TagGroups({
  dict,
  locale,
  industries,
}: {
  dict: Dictionary;
  locale: Locale;
  industries: Industry[];
}) {
  const groups: {
    key: string;
    label: string;
    tone: GroupTone;
    items: TagItem[];
  }[] = [];

  if (industries.length > 0) {
    groups.push({
      key: "sectors",
      label: dict.home.sectorsLabel,
      tone: "link",
      items: industries.map((industry) => ({
        label: industry.name,
        href: localePath(locale, `/industries/${industry.slug}`),
      })),
    });
  }

  groups.push(
    {
      key: "roles",
      label: dict.home.rolesLabel,
      tone: "neutral",
      items: dict.home.roles.map((label) => ({ label })),
    },
    {
      key: "processes",
      label: dict.home.processesLabel,
      tone: "accent",
      items: dict.home.processes.map((label) => ({ label })),
    },
  );

  return (
    <div
      className={
        industries.length > 0
          ? "mt-8 grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-3"
          : "mt-8 grid items-start gap-8 sm:grid-cols-2"
      }
    >
      {groups.map((group) => (
        <div key={group.key}>
          <h3 className="font-heading text-base font-semibold leading-6">
            {group.label}
          </h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {group.items.map((item) => (
              <li key={item.href ?? item.label}>
                {item.href ? (
                  <Link
                    href={item.href}
                    className={`${chipBase} ${chipTone.link}`}
                  >
                    {item.label}
                    <ArrowUpRight aria-hidden className="size-3.5" />
                  </Link>
                ) : (
                  <span className={`${chipBase} ${chipTone[group.tone]}`}>
                    {item.label}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
