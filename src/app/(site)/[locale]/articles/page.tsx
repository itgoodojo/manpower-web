import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getPublicList } from "@/lib/api";
import type { Article } from "@/lib/types";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { InnerHero } from "@/components/site/inner-hero";
import { ArticleRows } from "@/components/site/article-rows";
import { Pagination } from "@/components/site/pagination";
import { SiteEmpty } from "@/components/site/site-empty";
import { CtaBand } from "@/components/site/cta-band";
import { getDictionary } from "@/i18n";
import { isLocale, localePath } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";

export const revalidate = 60;

const LIMIT = 9;

function parsePageParam(value: string | undefined): number | null {
  if (value === undefined) return 1;
  if (!/^\d+$/.test(value)) return null;
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 ? page : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildLocalizedMetadata({
    locale,
    path: "/articles",
    title: dict.articles.metaTitle,
    description: dict.articles.metaDescription,
  });
}

export default async function ArticlesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const { page: pageParam } = await searchParams;
  const parsedPage = parsePageParam(pageParam);
  if (parsedPage === null) redirect(localePath(locale, "/articles"));
  const page = parsedPage;

  let articles: Article[] = [];
  let totalPages = 1;
  let unavailable = false;
  try {
    const result = await getPublicList<Article>(
      `/articles?page=${page}&limit=${LIMIT}`,
    );
    articles = result.items;
    totalPages = Math.max(1, result.meta?.totalPages ?? 1);
  } catch {
    unavailable = true;
  }

  if (!unavailable && page > totalPages) {
    redirect(localePath(locale, "/articles"));
  }

  const contactAction = (
    <Button asChild variant="outline" size="lg" className="px-4">
      <Link href={localePath(locale, "/contact")}>
        {dict.common.contactUs}
      </Link>
    </Button>
  );

  return (
    <>
      <InnerHero
        locale={locale}
        crumbs={[{ label: dict.articles.title }]}
        title={dict.articles.title}
        lead={dict.articles.lead}
      />

      <Container className="py-12 sm:py-16">
        {unavailable ? (
          <SiteEmpty
            title={dict.common.unavailableTitle}
            description={dict.common.unavailableDescription}
            action={contactAction}
          />
        ) : articles.length === 0 ? (
          <SiteEmpty
            title={dict.articles.emptyTitle}
            description={dict.articles.emptyDescription}
            action={contactAction}
          />
        ) : (
          <>
            <ArticleRows articles={articles} locale={locale} dict={dict} />
            <Pagination
              page={page}
              totalPages={totalPages}
              basePath="/articles"
              locale={locale}
            />
          </>
        )}
      </Container>

      <CtaBand
        title={dict.home.ctaTitle}
        lead={dict.home.ctaLead}
        buttonLabel={dict.home.ctaButton}
        href={localePath(locale, "/contact")}
      />
    </>
  );
}
