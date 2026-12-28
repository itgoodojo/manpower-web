"use client";

import { useRef, useState, useTransition } from "react";
import { FileText, ImagePlus, Loader2, Search, UploadCloud } from "lucide-react";
import {
  listMediaAction,
  uploadMediaDirect,
} from "@/actions/media";
import { FormError } from "@/components/admin/form-controls";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { ListMeta, Media } from "@/lib/types";

export function MediaPickerButton({
  onSelect,
  label = "Choose from media",
  className,
}: {
  onSelect: (url: string) => void;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Media[]>([]);
  const [meta, setMeta] = useState<ListMeta | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const load = async (page = 1, term = search) => {
    setLoading(true);
    setError(null);
    const res = await listMediaAction({ page, search: term });
    setLoading(false);
    if (res.ok && res.data) {
      setItems(res.data.items);
      setMeta(res.data.meta);
    } else if (!res.ok) {
      setError(res.message);
    }
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) void load(1, search);
  };

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    event.target.value = "";
    startTransition(async () => {
      const res = await uploadMediaDirect(formData);
      if (res.ok && res.data) {
        onSelect(res.data.url);
        setOpen(false);
      } else if (!res.ok) {
        setError(res.message);
      }
    });
  };

  const select = (url: string) => {
    onSelect(url);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={className ?? "h-9 rounded-full px-4"}
        >
          <ImagePlus aria-hidden className="size-4" />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Media library</DialogTitle>
          <DialogDescription>
            Pick an existing file or upload a new one (max 10 MB).
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void load(1, search);
            }}
            className="flex min-w-[200px] flex-1 gap-2"
          >
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search file name"
              aria-label="Search media"
              className="h-9 rounded-lg"
            />
            <Button type="submit" variant="outline" className="h-9 rounded-full px-4">
              <Search aria-hidden className="size-4" />
              Search
            </Button>
          </form>
          <label
            className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border px-4 text-sm font-medium transition-colors hover:bg-muted ${
              pending ? "pointer-events-none opacity-60" : ""
            }`}
          >
            {pending ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : (
              <UploadCloud aria-hidden className="size-4" />
            )}
            {pending ? "Uploading…" : "Upload new"}
            <input
              type="file"
              className="sr-only"
              onChange={handleUpload}
              disabled={pending}
            />
          </label>
        </div>

        {error && <FormError message={error} />}

        {loading ? (
          <div className="grid h-48 place-items-center">
            <Loader2 aria-hidden className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            No media found. Upload a file to get started.
          </p>
        ) : (
          <div className="grid max-h-[320px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => select(item.url)}
                className="group overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-accent/60 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {item.mimeType.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={item.fileName}
                    className="aspect-[4/3] w-full bg-muted object-cover"
                  />
                ) : (
                  <div className="grid aspect-[4/3] w-full place-items-center bg-muted text-muted-foreground">
                    <FileText aria-hidden className="size-6" />
                  </div>
                )}
                <span className="block truncate px-2.5 py-2 text-xs font-medium text-foreground">
                  {item.fileName}
                </span>
              </button>
            ))}
          </div>
        )}

        {meta && meta.totalPages > 1 ? (
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 rounded-full px-3"
              disabled={meta.page <= 1 || loading}
              onClick={() => void load(meta.page - 1, search)}
            >
              Previous
            </Button>
            <span>
              Page {meta.page} of {meta.totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 rounded-full px-3"
              disabled={meta.page >= meta.totalPages || loading}
              onClick={() => void load(meta.page + 1, search)}
            >
              Next
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/**
 * Image URL input with a preview, a Remove button and the media-library
 * picker. Keeps a controlled value so the form submits the picked URL.
 */
export function MediaUrlField({
  id,
  name,
  defaultValue,
}: {
  id: string;
  name: string;
  defaultValue?: string | null;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  const apply = (url: string) => {
    setValue(url);
    requestAnimationFrame(() => {
      inputRef.current?.dispatchEvent(new Event("input", { bubbles: true }));
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          ref={inputRef}
          id={id}
          name={name}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="https://…"
          className="h-9 min-w-[200px] flex-1 rounded-lg"
        />
        <MediaPickerButton onSelect={apply} label="Choose" />
      </div>
      {value ? (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt=""
            className="h-20 w-32 rounded-lg border border-border bg-muted object-cover"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="rounded-full"
            onClick={() => apply("")}
          >
            Remove
          </Button>
        </div>
      ) : null}
    </div>
  );
}
