import type { Metadata } from "next";
import { apiFetchList } from "@/lib/api";
import type { Media } from "@/lib/types";
import { deleteMedia } from "@/actions/media";
import { MediaUpload } from "@/components/admin/media-upload";
import { DeleteButton } from "@/components/admin/delete-button";
import { CopyUrlButton } from "@/components/admin/copy-url-button";
import { MediaPreviewDialog } from "@/components/admin/media-preview-dialog";
import { AdminListToolbar } from "@/components/admin/list-toolbar";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = {
  title: "Media",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type SearchParams = Promise<{ page?: string; search?: string }>;

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const search = sp.search?.trim() ?? "";
  const query = new URLSearchParams({ page: String(page), limit: "12" });
  if (search) query.set("search", search);
  const { items: media, meta } = await apiFetchList<Media>(
    `/admin/media?${query.toString()}`,
  );

  return (
    <div>
      <PageHeader
        title="Media"
        description="Upload images and files to use across your content."
      />

      <div className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(16,42,76,0.04)]">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Upload a file
        </p>
        <MediaUpload />
      </div>

      <AdminListToolbar
        actionPath="/admin/media"
        search={search || undefined}
        placeholder="Search file name…"
      />

      {media.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title={search ? "No files match" : "No files yet"}
            description={
              search
                ? "No media matches your search."
                : "Upload your first image or file."
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {media.map((m) => (
              <div
                key={m.id}
                className="group rounded-2xl border border-border bg-card p-3 shadow-[0_1px_2px_rgba(16,42,76,0.04)] transition-colors hover:border-accent/50"
              >
                {m.mimeType.startsWith("image/") ? (
                  <MediaPreviewDialog
                    src={m.url}
                    alt={m.fileName}
                    fileName={m.fileName}
                    url={m.url}
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-muted text-sm text-muted-foreground">
                    {m.mimeType}
                  </div>
                )}
                <div className="mt-3.5 truncate text-sm font-medium text-secondary">
                  {m.fileName}
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatBytes(m.size)}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <a
                    href={m.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Open
                  </a>
                  <div className="flex items-center gap-2">
                    <CopyUrlButton url={m.url} />
                    <DeleteButton
                      action={deleteMedia.bind(null, m.id)}
                      itemName={m.fileName}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <ListPagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 1}
            total={meta?.total}
            basePath="/admin/media"
            params={{ search: search || undefined }}
          />
        </>
      )}
    </div>
  );
}
