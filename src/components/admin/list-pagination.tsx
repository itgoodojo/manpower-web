import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

function hrefFor(
  basePath: string,
  params: Record<string, string | undefined>,
  page: number,
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (!value || key === "page") continue;
    query.set(key, value);
  }
  if (page > 1) query.set("page", String(page));
  const qs = query.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function ListPagination({
  page,
  totalPages,
  total,
  basePath,
  params = {},
}: {
  page: number;
  totalPages: number;
  total?: number;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1 && total === undefined) return null;
  const current = Math.min(Math.max(1, page), Math.max(1, totalPages));

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <p>
        {total !== undefined ? (
          <>
            <span className="font-medium tabular-nums text-foreground">{total}</span>{" "}
            {total === 1 ? "item" : "items"}
            {totalPages > 1 ? " · " : ""}
          </>
        ) : null}
        {totalPages > 1 ? `Page ${current} of ${totalPages}` : null}
      </p>
      {totalPages > 1 ? (
        <div className="flex items-center gap-2">
          {current > 1 ? (
            <Button asChild variant="outline" size="sm" className="h-9 rounded-full px-4">
              <Link href={hrefFor(basePath, params, current - 1)}>
                <ChevronLeft aria-hidden className="size-4" />
                Previous
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="h-9 rounded-full px-4" disabled>
              <ChevronLeft aria-hidden className="size-4" />
              Previous
            </Button>
          )}
          {current < totalPages ? (
            <Button asChild variant="outline" size="sm" className="h-9 rounded-full px-4">
              <Link href={hrefFor(basePath, params, current + 1)}>
                Next
                <ChevronRight aria-hidden className="size-4" />
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="h-9 rounded-full px-4" disabled>
              Next
              <ChevronRight aria-hidden className="size-4" />
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
