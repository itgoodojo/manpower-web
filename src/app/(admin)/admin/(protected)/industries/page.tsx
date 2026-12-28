import type { Metadata } from "next";
import Link from "next/link";
import { apiFetchList } from "@/lib/api";
import type { Industry } from "@/lib/types";
import { deleteIndustry } from "@/actions/industries";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DeleteButton } from "@/components/admin/delete-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminListToolbar } from "@/components/admin/list-toolbar";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = {
  title: "Industries",
};

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

type SearchParams = Promise<{
  page?: string;
  search?: string;
  status?: string;
  saved?: string;
}>;

export default async function AdminIndustriesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const search = sp.search?.trim() ?? "";
  const status = STATUS_OPTIONS.some((s) => s.value === sp.status)
    ? sp.status
    : undefined;
  const query = new URLSearchParams({ page: String(page), limit: "20" });
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  const { items: industries, meta } = await apiFetchList<Industry>(
    `/admin/industries?${query.toString()}`,
  );
  const filtered = Boolean(search || status);

  const newBtn = (
    <Button asChild size="sm" className="h-9 rounded-full px-4">
      <Link href="/admin/industries/new">New industry</Link>
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="Industries"
        description="The sectors you serve, shown in order."
        action={newBtn}
      />

      {sp.saved === "1" && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Saved.
        </p>
      )}

      <AdminListToolbar
        actionPath="/admin/industries"
        search={search || undefined}
        status={status}
        statuses={STATUS_OPTIONS}
        placeholder="Search name or slug…"
      />

      {industries.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title={filtered ? "No results" : "No industries yet"}
            description={
              filtered
                ? "No items match your search or filters."
                : "Add the sectors you serve."
            }
            action={filtered ? undefined : newBtn}
          />
        </div>
      ) : (
        <>
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(16,42,76,0.04)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Order</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {industries.map((i) => (
                <TableRow key={i.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/admin/industries/${i.id}`}
                      className="transition-colors hover:text-primary"
                    >
                      {i.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={i.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {i.sortOrder}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full px-3.5"
                      >
                        <Link href={`/admin/industries/${i.id}`}>
                          Edit
                        </Link>
                      </Button>
                      <DeleteButton
                        action={deleteIndustry.bind(null, i.id)}
                        itemName={i.name}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <ListPagination
          page={meta?.page ?? page}
          totalPages={meta?.totalPages ?? 1}
          total={meta?.total}
          basePath="/admin/industries"
          params={{ search: search || undefined, status }}
        />
        </>
      )}
    </div>
  );
}
