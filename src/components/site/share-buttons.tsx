"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/provider";

const buttonClass =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-foreground/40 px-4 text-sm font-medium text-foreground/80 transition-colors hover:border-accent hover:text-accent";

export function ShareButtons({ title }: { title: string }) {
  const { dict } = useI18n();
  const [copied, setCopied] = useState(false);

  const currentUrl = () =>
    typeof window === "undefined" ? "" : window.location.href;

  const openShare = (buildUrl: (url: string) => string) => {
    const url = currentUrl();
    window.open(
      buildUrl(url),
      "_blank",
      "noopener,noreferrer,width=640,height=560",
    );
  };

  const copyLink = async () => {
    const url = currentUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(dict.common.copyLink, url);
    }
  };

  return (
    <div className="mt-10 flex flex-wrap items-center gap-2 border-t-2 border-foreground/90 pt-6">
      <span className="mr-1 text-sm font-medium text-muted-foreground">
        {dict.articles.shareLabel}
      </span>
      <button
        type="button"
        className={buttonClass}
        onClick={() =>
          openShare(
            (url) =>
              `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
          )
        }
      >
        X
      </button>
      <button
        type="button"
        className={buttonClass}
        onClick={() =>
          openShare(
            (url) =>
              `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
          )
        }
      >
        Facebook
      </button>
      <button
        type="button"
        className={buttonClass}
        onClick={() =>
          openShare(
            (url) =>
              `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
          )
        }
      >
        WhatsApp
      </button>
      <button type="button" className={cn(buttonClass)} onClick={copyLink}>
        {copied ? (
          <Check aria-hidden className="size-4 text-accent" />
        ) : (
          <Link2 aria-hidden className="size-4" />
        )}
        {copied ? dict.common.copied : dict.common.copyLink}
      </button>
    </div>
  );
}
