import Link from "next/link";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/admin/form-controls";

export function AdminListToolbar({
  actionPath,
  search,
  status,
  statuses,
  placeholder = "Search…",
  searchLabel = "Search",
  statusLabel = "Status",
}: {
  actionPath: string;
  search?: string;
  status?: string;
  statuses?: Array<{ value: string; label: string }>;
  placeholder?: string;
  searchLabel?: string;
  statusLabel?: string;
}) {
  const hasFilters = Boolean(search || status);

  return (
    <form
      method="get"
      action={actionPath}
      className="mt-5 flex flex-wrap items-end gap-2 rounded-2xl border border-border bg-card p-3 shadow-[0_1px_2px_rgba(16,42,76,0.04)]"
    >
      <div className="min-w-[200px] flex-1 space-y-1.5">
        <Label htmlFor="search" className="text-xs text-muted-foreground">
          {searchLabel}
        </Label>
        <Input
          id="search"
          name="search"
          defaultValue={search ?? ""}
          placeholder={placeholder}
          className="h-9 rounded-lg"
        />
      </div>
      {statuses && statuses.length > 0 ? (
        <div className="w-40 space-y-1.5">
          <Label htmlFor="status" className="text-xs text-muted-foreground">
            {statusLabel}
          </Label>
          <NativeSelect id="status" name="status" defaultValue={status ?? ""}>
            <option value="">All</option>
            {statuses.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      ) : null}
      <Button type="submit" size="sm" className="h-9 rounded-full px-4">
        <Search aria-hidden className="size-4" />
        Filter
      </Button>
      {hasFilters ? (
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="h-9 rounded-full px-4"
        >
          <Link href={actionPath}>
            <X aria-hidden className="size-4" />
            Reset
          </Link>
        </Button>
      ) : null}
    </form>
  );
}
