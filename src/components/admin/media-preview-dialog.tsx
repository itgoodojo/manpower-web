"use client";

import { useState } from "react";
import { CopyUrlButton } from "@/components/admin/copy-url-button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function MediaPreviewDialog({
  src,
  alt,
  fileName,
  url,
}: {
  src: string;
  alt: string;
  fileName: string;
  url: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`Preview ${fileName}`}
          className="block w-full cursor-zoom-in overflow-hidden rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className="aspect-[4/3] w-full bg-muted object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="truncate text-base">{fileName}</DialogTitle>
        </DialogHeader>
        <div className="grid place-items-center rounded-xl border border-border bg-muted/30 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className="max-h-[60vh] w-auto max-w-full rounded-lg object-contain"
          />
        </div>
        <div className="flex justify-end">
          <CopyUrlButton url={url} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
