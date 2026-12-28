import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Article } from "@/lib/types";
import type { Dictionary } from "@/i18n";
import { formatMessage, localePath, type Locale } from "@/i18n/config";
import { localizeArticle } from "@/lib/article-locale";
import { formatDate, readingMinutes } from "@/lib/format";

export function ArticleRows({
  articles,
  locale,
  dict,
}: {
  articles: Article[];
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <ul className="border-t-2 border-foreground/90">
      {articles.map((article) => {
        const localized = localizeArticle(article, locale);
        const minutes = readingMinutes(localized.content);

        return (
          <li key={article.id} className="border-b-2 border-foreground/90">
            <Link
              href={localePath(locale, `/articles/${article.slug}`)}
              className="group grid gap-2 py-6 sm:grid-cols-[150px_minmax(0,1fr)_auto] sm:items-start sm:gap-6"
            >
              <span className="font-mono text-xs text-muted-foreground">
                {formatDate(article.publishedAt ?? article.createdAt, locale)}
              </span>
              <span>
                <span className="block font-heading text-xl font-semibold leading-7 tracking-tight transition-colors group-hover:text-accent">
                  {localized.title}
                </span>
                {localized.excerpt ? (
                  <span className="mt-2 block max-w-[68ch] text-sm leading-6 text-muted-foreground">
                    {localized.excerpt}
                  </span>
                ) : null}
                <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  {formatMessage(dict.articles.readingTime, { minutes })}
                </span>
              </span>
              <ArrowUpRight
                aria-hidden
                className="hidden size-5 text-muted-foreground transition-colors group-hover:text-accent sm:block"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
