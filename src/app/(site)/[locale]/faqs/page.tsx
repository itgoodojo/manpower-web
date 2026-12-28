import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicList } from "@/lib/api";
import type { Faq } from "@/lib/types";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { InnerHero } from "@/components/site/inner-hero";
import { FaqAccordion } from "@/components/site/faq-accordion";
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
    path: "/faqs",
    title: dict.faqs.metaTitle,
    description: dict.faqs.metaDescription,
  });
}

export default async function FaqsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  let faqs: Faq[] = [];
  let unavailable = false;
  try {
    faqs = (await getPublicList<Faq>("/faqs?page=1&limit=100")).items;
  } catch {
    unavailable = true;
  }

  return (
    <>
      <InnerHero
        locale={locale}
        crumbs={[{ label: dict.faqs.title }]}
        title={dict.faqs.title}
        lead={dict.faqs.lead}
      />

      <Container className="py-12 sm:py-16">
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
        ) : faqs.length === 0 ? (
          <SiteEmpty
            title={dict.faqs.emptyTitle}
            description={dict.faqs.emptyDescription}
            action={
              <Button asChild variant="outline" size="lg" className="px-4">
                <Link href={localePath(locale, "/contact")}>
                  {dict.common.contactUs}
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-12">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="text-balance font-heading text-2xl font-semibold sm:text-3xl">
                {dict.faqs.ctaTitle}
              </h2>
              <p className="mt-2 max-w-sm text-base leading-7 text-muted-foreground">
                {dict.faqs.ctaLead}
              </p>
              <Button asChild className="mt-5">
                <Link href={localePath(locale, "/contact")}>
                  {dict.faqs.ctaButton}
                </Link>
              </Button>
            </div>
            <FaqAccordion faqs={faqs} />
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
