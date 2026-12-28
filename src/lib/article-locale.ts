import type { Locale } from "@/i18n/config";
import type { Article } from "@/lib/types";

export interface LocalizedArticle {
  title: string;
  excerpt: string | null;
  content: string | null;
}

/**
 * Pick the article copy for a locale. English lives in `title`/`excerpt`/
 * `content`; Indonesian in `titleId`/`excerptId`/`contentId`. On `/id` each
 * field falls back to English independently when the Indonesian one is empty,
 * so partial translations still render. Client-safe (no server imports) so
 * cards can use it too.
 */
export function localizeArticle(
  article: Article,
  locale: Locale,
): LocalizedArticle {
  if (locale !== "id") {
    return {
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
    };
  }
  const pick = (id: string | null | undefined, en: string | null) => {
    const value = id?.trim();
    return value ? value : en;
  };
  return {
    title: pick(article.titleId, article.title) ?? article.title,
    excerpt: pick(article.excerptId, article.excerpt),
    content: pick(article.contentId, article.content),
  };
}
