import type { Locale } from "@/i18n/config";
import { stripHtml } from "@/lib/content";

export function formatDate(
  value: string | null | undefined,
  locale: Locale,
): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString(locale === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function readingMinutes(html: string | null | undefined): number {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
