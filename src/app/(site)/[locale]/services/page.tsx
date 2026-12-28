import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicList } from "@/lib/api";
import type { Service } from "@/lib/types";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { InnerHero } from "@/components/site/inner-hero";
import { EngagementCard } from "@/components/site/engagement-card";
import { SiteEmpty } from "@/components/site/site-empty";
import { CtaBand } from "@/components/site/cta-band";
import { getDictionary } from "@/i18n";
import { isLocale, localePath } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";

export const revalidate = 60;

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
    path: "/services",
    title: dict.services.metaTitle,
    description: dict.services.metaDescription,
  });
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  let services: Service[] = [];
  let unavailable = false;
  try {
    services = (await getPublicList<Service>("/services?page=1&limit=100"))
      .items;
  } catch {
    unavailable = true;
  }

  return (
    <>
      <InnerHero
        locale={locale}
        crumbs={[{ label: dict.services.title }]}
        title={dict.services.title}
        lead={dict.services.lead}
      />

      <Container className="py-12 sm:py-16">
        <h2 className="sr-only">{dict.services.title}</h2>
        {unavailable ? (
          <SiteEmpty
            title={dict.common.unavailableTitle}
            description={dict.common.unavailableDescription}
            action={
              <Button asChild variant="outline" size="lg" className="px-4">
                <Link href={localePath(locale, "/contact")}>
                  {dict.common.contactUs}
                </Link>
              </Button>
            }
          />
        ) : services.length === 0 ? (
          <SiteEmpty
            title={dict.services.emptyTitle}
            description={dict.services.emptyDescription}
            action={
              <Button asChild variant="outline" size="lg" className="px-4">
                <Link href={localePath(locale, "/contact")}>
                  {dict.common.contactUs}
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {services.map((service) => (
              <EngagementCard
                key={service.id}
                service={service}
                locale={locale}
                typeLabels={dict.home.modelTypes}
                laneLabels={dict.home.lanes}
                fallbackSummary={dict.services.detail.fallbackSummary}
                viewLabel={dict.common.viewDetail}
              />
            ))}
          </div>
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
