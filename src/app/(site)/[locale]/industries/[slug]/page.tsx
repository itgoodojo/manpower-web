import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ApiRequestError, getPublic, getPublicList } from "@/lib/api";
import type { Industry } from "@/lib/types";
import { Container } from "@/components/layout/container";
import { InnerHero } from "@/components/site/inner-hero";
import { DetailSidebar } from "@/components/site/detail-sidebar";
import { CtaBand } from "@/components/site/cta-band";
import { getDictionary } from "@/i18n";
import { isLocale, LOCALES, localePath } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { mediaUrl } from "@/lib/media";

export const revalidate = 60;

const getIndustry = cache((slug: string) =>
  getPublic<Industry>(`/industries/${slug}`),
);

export async function generateStaticParams() {
  try {
    const { items } = await getPublicList<Industry>(
      "/industries?page=1&limit=100",
    );
    return LOCALES.flatMap((locale) =>
      items.map((item) => ({ locale, slug: item.slug })),
    );
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  try {
    const industry = await getIndustry(slug);
    return buildLocalizedMetadata({
      locale,
      path: `/industries/${slug}`,
      title: industry.name,
      description: industry.description ?? dict.industries.metaDescription,
      image: industry.image ? mediaUrl(industry.image) : undefined,
    });
  } catch {
    return buildLocalizedMetadata({
      locale,
      path: `/industries/${slug}`,
      title: dict.industries.title,
      description: dict.industries.metaDescription,
    });
  }
}

export default async function IndustryPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  let industry: Industry;
  try {
    industry = await getIndustry(slug);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) notFound();
    throw error;
  }

  let related: Industry[] = [];
  try {
    const { items } = await getPublicList<Industry>(
      "/industries?page=1&limit=5",
    );
    related = items.filter((item) => item.id !== industry.id).slice(0, 3);
  } catch {
    related = [];
  }

  return (
    <>
      <InnerHero
        locale={locale}
        crumbs={[
          { label: dict.industries.title, href: "/industries" },
          { label: industry.name },
        ]}
        title={industry.name}
        lead={industry.description ?? undefined}
      />

      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.55fr_0.95fr] lg:items-start lg:gap-14">
          <article>
            {industry.image ? (
              <div className="relative mb-8 aspect-video overflow-hidden border-2 border-foreground/90 bg-muted">
                <Image
                  src={mediaUrl(industry.image)}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className="object-cover"
                />
              </div>
            ) : null}

            {industry.description ? (
              <div className="space-y-5 whitespace-pre-wrap text-[1.0625rem] leading-8 text-foreground/85">
                {industry.description}
              </div>
            ) : (
              <p className="text-base leading-7 text-muted-foreground">
                {dict.industries.detail.fallbackDescription}
              </p>
            )}
          </article>

          <DetailSidebar locale={locale} />
        </div>

        {related.length > 0 ? (
          <section className="mt-16 border-t-2 border-foreground/90 pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
                {dict.industries.detail.otherTitle}
              </h2>
              <Link
                href={localePath(locale, "/industries")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                {dict.industries.detail.otherLink}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
            <ul className="mt-5 grid gap-5 sm:grid-cols-3">
              {related.map((item) => (
                <li key={item.id}>
                  <Link
                    href={localePath(locale, `/industries/${item.slug}`)}
                    className="group block h-full border-2 border-foreground/90 bg-card p-5 transition-colors hover:border-accent"
                  >
                    <span className="font-heading text-lg font-semibold leading-6 transition-colors group-hover:text-accent">
                      {item.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Container>

      <CtaBand
        title={dict.industries.detail.ctaTitle}
        lead={dict.industries.detail.ctaLead}
        buttonLabel={dict.industries.detail.ctaButton}
        href={localePath(locale, "/contact")}
      />
    </>
  );
}
