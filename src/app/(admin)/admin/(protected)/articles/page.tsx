import type { Metadata } from "next";
import Link from "next/link";
import { apiFetchList } from "@/lib/api";
import type { Article } from "@/lib/types";
import { deleteArticle } from "@/actions/articles";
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
  title: "Articles",
};

const STATUS_OPTIONS = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED", label: "Archived" },
];

type SearchParams = Promise<{
  page?: string;
  search?: string;
  status?: string;
  saved?: string;
}>;

export default async function AdminArticlesPage({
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
  const { items: articles, meta } = await apiFetchList<Article>(
    `/admin/articles?${query.toString()}`,
  );
  const filtered = Boolean(search || status);

  const newBtn = (
    <Button asChild size="sm" className="h-9 rounded-full px-4">
      <Link href="/admin/articles/new">New article</Link>
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="Articles"
        description="Write and publish articles for your audience."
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
        actionPath="/admin/articles"
        search={search || undefined}
        status={status}
        statuses={STATUS_OPTIONS}
        placeholder="Search title or slug…"
      />

      {articles.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title={filtered ? "No results" : "No articles yet"}
            description={
              filtered
                ? "No items match your search or filters."
                : "Create your first article to get started."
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
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Published</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {articles.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="max-w-[18rem] font-medium">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <Link
                        href={`/admin/articles/${a.id}`}
                        className="transition-colors hover:text-primary"
                      >
                        {a.title}
                      </Link>
                      <span
                        className="rounded-full border border-border px-1.5 py-0.5 font-mono text-[10px] font-normal text-muted-foreground"
                        title={
                          a.titleId || a.excerptId || a.contentId
                            ? "English and Bahasa Indonesia copy"
                            : "English only — /id falls back to English"
                        }
                      >
                        {a.titleId || a.excerptId || a.contentId ? "EN·ID" : "EN"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={a.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {a.publishedAt
                      ? new Date(a.publishedAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full px-3.5"
                      >
                        <Link href={`/admin/articles/${a.id}`}>
                          Edit
                        </Link>
                      </Button>
                      <DeleteButton
                        action={deleteArticle.bind(null, a.id)}
                        itemName={a.title}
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
          basePath="/admin/articles"
          params={{ search: search || undefined, status }}
        />
        </>
      )}
    </div>
  );
}
