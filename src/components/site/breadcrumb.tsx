import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getDictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { breadcrumbSchema, type Crumb } from "@/lib/schema";
import { JsonLd } from "@/components/json-ld";

export function Breadcrumb({
  locale,
  items,
}: {
  locale: Locale;
  items: Crumb[];
}) {
  const dict = getDictionary(locale);
  const crumbs: Crumb[] = [{ label: dict.nav.home, href: "/" }, ...items];

  return (
    <>
      <nav aria-label={dict.common.breadcrumb} className="text-sm">
        <ol className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
          {crumbs.map((crumb, index) => {
            const isLast = index === crumbs.length - 1;
            return (
              <li
                key={`${crumb.label}-${index}`}
                className="flex items-center gap-1.5"
              >
                {index > 0 ? (
                  <ChevronRight aria-hidden className="size-3.5 opacity-60" />
                ) : null}
                {crumb.href && !isLast ? (
                  <Link
                    href={localePath(locale, crumb.href)}
                    className="transition-colors hover:text-foreground"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? "page" : undefined}
                    className="font-medium text-foreground/80"
                  >
                    {crumb.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbSchema(crumbs, locale)} />
    </>
  );
}
