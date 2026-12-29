import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ApiRequestError, getPublic, getPublicList } from "@/lib/api";
import type { Service } from "@/lib/types";
import { Container } from "@/components/layout/container";
import { InnerHero } from "@/components/site/inner-hero";
import { EngagementCard } from "@/components/site/engagement-card";
import { DetailSidebar } from "@/components/site/detail-sidebar";
import { ProcessTimeline } from "@/components/site/process-timeline";
import { CtaBand } from "@/components/site/cta-band";
import { JsonLd } from "@/components/json-ld";
import { getDictionary } from "@/i18n";
import { isLocale, LOCALES, localePath } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { serviceSchema } from "@/lib/schema";
import { mediaUrl } from "@/lib/media";
import { engagementTypeForSlug } from "@/lib/manpower-services";

export const revalidate = 60;

const getService = cache((slug: string) => getPublic<Service>(`/services/${slug}`));

export async function generateStaticParams() {
  try {
    const { items } = await getPublicList<Service>(
      "/services?page=1&limit=100",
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
    const service = await getService(slug);
    return buildLocalizedMetadata({
      locale,
      path: `/services/${slug}`,
      title: service.title,
      description: service.shortDescription ?? dict.services.metaDescription,
      image: service.image ? mediaUrl(service.image) : undefined,
    });
  } catch {
    return buildLocalizedMetadata({
      locale,
      path: `/services/${slug}`,
      title: dict.services.title,
      description: dict.services.metaDescription,
    });
  }
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  let service: Service;
  try {
    service = await getService(slug);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) notFound();
    throw error;
  }

  let related: Service[] = [];
  try {
    const { items } = await getPublicList<Service>("/services?page=1&limit=5");
    related = items.filter((item) => item.id !== service.id).slice(0, 3);
  } catch {
    related = [];
  }

  const type = engagementTypeForSlug(service.slug);
  const typeLabel = type ? dict.home.modelTypes[type] : null;

  return (
    <>
      <InnerHero
        locale={locale}
        crumbs={[
          { label: dict.services.title, href: "/services" },
          { label: service.title },
        ]}
        title={service.title}
        lead={service.shortDescription ?? dict.services.detail.fallbackSummary}
      />

      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.55fr_0.95fr] lg:items-start lg:gap-14">
          <article>
            {service.image ? (
              <div className="relative mb-8 aspect-video overflow-hidden border-2 border-foreground/90 bg-muted">
                <Image
                  src={mediaUrl(service.image)}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className="object-cover"
                />
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
                {dict.services.detail.overviewTitle}
              </h2>
              {typeLabel ? (
                <span className="border border-foreground/40 px-2 py-1 font-mono text-[11px] uppercase leading-none tracking-[0.04em]">
                  {typeLabel}
                </span>
              ) : null}
            </div>

            {service.description ? (
              <div className="mt-4 space-y-5 whitespace-pre-wrap text-[1.0625rem] leading-8 text-foreground/85">
                {service.description}
              </div>
            ) : (
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {dict.services.detail.fallbackSummary}
              </p>
            )}

            <div className="mt-12">
              <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
                {dict.services.detail.howWeRunTitle}
              </h2>
              <p className="mt-2 max-w-[62ch] text-base leading-7 text-muted-foreground">
                {dict.home.processLead}
              </p>
              <div className="mt-6">
                <ProcessTimeline
                  steps={dict.home.steps}
                  labels={{
                    tablist: dict.services.detail.howWeRunTitle,
                    previous: dict.common.previous,
                    next: dict.common.next,
                    pause: dict.common.pauseAutoplay,
                    play: dict.common.playAutoplay,
                  }}
                />
              </div>
            </div>

            <JsonLd
              data={serviceSchema({
                locale,
                path: `/services/${service.slug}`,
                title: service.title,
                description: service.shortDescription,
              })}
            />
          </article>

          <DetailSidebar locale={locale} />
        </div>

        {related.length > 0 ? (
          <section className="mt-16 border-t-2 border-foreground/90 pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
                {dict.services.detail.otherTitle}
              </h2>
              <Link
                href={localePath(locale, "/services")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                {dict.services.detail.otherLink}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <li key={item.id} className="min-w-0">
                  <EngagementCard
                    service={item}
                    locale={locale}
                    typeLabels={dict.home.modelTypes}
                    laneLabels={dict.home.lanes}
                    fallbackSummary={dict.services.detail.fallbackSummary}
                    viewLabel={dict.common.viewDetail}
                    compact
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Container>

      <CtaBand
        title={dict.services.detail.ctaTitle}
        lead={dict.services.detail.ctaLead}
        buttonLabel={dict.services.detail.ctaButton}
        href={localePath(locale, "/contact")}
      />
    </>
  );
}
