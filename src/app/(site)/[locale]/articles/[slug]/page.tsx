import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ApiRequestError, getPublic } from "@/lib/api";
import type { Article } from "@/lib/types";
import { Container } from "@/components/layout/container";
import { InnerHero } from "@/components/site/inner-hero";
import { ShareButtons } from "@/components/site/share-buttons";
import { CtaBand } from "@/components/site/cta-band";
import { JsonLd } from "@/components/json-ld";
import { getDictionary } from "@/i18n";
import { formatMessage, isLocale, localePath } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { localizeArticle } from "@/lib/article-locale";
import { contentToHtml } from "@/lib/content";
import { formatDate, readingMinutes } from "@/lib/format";
import { articleSchema } from "@/lib/schema";
import { mediaUrl } from "@/lib/media";

export const revalidate = 60;

const getArticle = cache((slug: string) =>
  getPublic<Article>(`/articles/${slug}`),
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  try {
    const article = await getArticle(slug);
    const localized = localizeArticle(article, locale);
    return buildLocalizedMetadata({
      locale,
      path: `/articles/${slug}`,
      title: localized.title,
      description: localized.excerpt ?? dict.articles.metaDescription,
      type: "article",
      image: article.coverImage ? mediaUrl(article.coverImage) : undefined,
    });
  } catch {
    return buildLocalizedMetadata({
      locale,
      path: `/articles/${slug}`,
      title: dict.articles.metaTitle,
      description: dict.articles.metaDescription,
    });
  }
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  let article: Article;
  try {
    article = await getArticle(slug);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) notFound();
    throw error;
  }

  const localized = localizeArticle(article, locale);
  const bodyHtml = contentToHtml(localized.content);
  const minutes = readingMinutes(localized.content);
  const published = formatDate(article.publishedAt ?? article.createdAt, locale);

  return (
    <>
      <InnerHero
        locale={locale}
        crumbs={[
          { label: dict.articles.title, href: "/articles" },
          { label: localized.title },
        ]}
        title={localized.title}
        lead={localized.excerpt ?? undefined}
      />

      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            <span>{published}</span>
            <span aria-hidden>·</span>
            <span>
              {formatMessage(dict.articles.readingTime, { minutes })}
            </span>
          </div>

          {article.coverImage ? (
            <div className="relative mt-6 aspect-video overflow-hidden border-2 border-foreground/90 bg-muted">
              <Image
                src={mediaUrl(article.coverImage)}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          ) : null}

          {bodyHtml ? (
            <div
              className="rich-text mt-8"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />
          ) : null}

          <ShareButtons title={localized.title} />

          <div className="mt-8">
            <Link
              href={localePath(locale, "/articles")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
            >
              <ArrowLeft aria-hidden className="size-4" />
              {dict.articles.backToList}
            </Link>
          </div>

          <JsonLd
            data={articleSchema({
              locale,
              path: `/articles/${article.slug}`,
              title: localized.title,
              description: localized.excerpt,
              image: article.coverImage ? mediaUrl(article.coverImage) : undefined,
              datePublished: article.publishedAt,
              dateModified: article.updatedAt,
              authorName: article.author?.name,
            })}
          />
        </div>
      </Container>

      <CtaBand
        title={dict.articles.relatedCtaTitle}
        lead={dict.articles.relatedCtaLead}
        buttonLabel={dict.home.ctaButton}
        href={localePath(locale, "/contact")}
      />
    </>
  );
}
