import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/utils";
import { formatMessage, localePath, type Locale } from "@/i18n/config";

function pageItems(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const items: (number | "ellipsis")[] = [];
  let previous = 0;
  for (const page of sorted) {
    if (page - previous > 1) items.push("ellipsis");
    items.push(page);
    previous = page;
  }
  return items;
}

export function Pagination({
  page,
  totalPages,
  basePath,
  locale,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  locale: Locale;
}) {
  if (totalPages <= 1) return null;

  const dict = getDictionary(locale);
  const hrefFor = (target: number) =>
    target > 1
      ? `${localePath(locale, basePath)}?page=${target}`
      : localePath(locale, basePath);

  const linkBase =
    "inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-lg border border-foreground/30 px-3 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent";

  return (
    <nav
      aria-label={dict.common.pagination}
      className="mt-12 flex flex-wrap items-center justify-center gap-2"
    >
      {page > 1 ? (
        <Link rel="prev" href={hrefFor(page - 1)} className={linkBase}>
          <ChevronLeft aria-hidden className="size-4" />
          <span className="hidden sm:inline">{dict.common.previous}</span>
        </Link>
      ) : (
        <span
          aria-hidden
          className={cn(
            linkBase,
            "pointer-events-none border-foreground/15 text-muted-foreground/50",
          )}
        >
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">{dict.common.previous}</span>
        </span>
      )}

      <ul className="flex items-center gap-1.5">
        {pageItems(page, totalPages).map((item, index) =>
          item === "ellipsis" ? (
            <li
              key={`ellipsis-${index}`}
              aria-hidden
              className="px-1 text-sm text-muted-foreground"
            >
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={hrefFor(item)}
                aria-current={item === page ? "page" : undefined}
                aria-label={formatMessage(dict.common.pageOf, {
                  page: item,
                  total: totalPages,
                })}
                className={cn(
                  "inline-flex size-10 items-center justify-center rounded-lg text-sm font-medium transition-colors",
                  item === page
                    ? "bg-navy text-secondary-foreground"
                    : "text-foreground/80 hover:bg-flame-soft hover:text-foreground",
                )}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ul>

      {page < totalPages ? (
        <Link rel="next" href={hrefFor(page + 1)} className={linkBase}>
          <span className="hidden sm:inline">{dict.common.next}</span>
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span
          aria-hidden
          className={cn(
            linkBase,
            "pointer-events-none border-foreground/15 text-muted-foreground/50",
          )}
        >
          <span className="hidden sm:inline">{dict.common.next}</span>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
