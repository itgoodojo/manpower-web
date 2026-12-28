import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getPublicList } from "@/lib/api";
import type { Industry } from "@/lib/types";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { InnerHero } from "@/components/site/inner-hero";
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
    path: "/industries",
    title: dict.industries.metaTitle,
    description: dict.industries.metaDescription,
  });
}

export default async function IndustriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  let industries: Industry[] = [];
  let unavailable = false;
  try {
    industries = (await getPublicList<Industry>("/industries?page=1&limit=100"))
      .items;
  } catch {
    unavailable = true;
  }

  return (
    <>
      <InnerHero
        locale={locale}
        crumbs={[{ label: dict.industries.title }]}
        title={dict.industries.title}
        lead={dict.industries.lead}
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
        ) : industries.length === 0 ? (
          <SiteEmpty
            title={dict.industries.emptyTitle}
            description={dict.industries.emptyDescription}
            action={
              <Button asChild variant="outline" size="lg" className="px-4">
                <Link href={localePath(locale, "/contact")}>
                  {dict.common.contactUs}
                </Link>
              </Button>
            }
          />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((industry) => (
              <li key={industry.id}>
                <Link
                  href={localePath(locale, `/industries/${industry.slug}`)}
                  className="group relative flex h-full flex-col border-2 border-foreground/90 bg-card p-6 pt-7 transition-colors hover:border-accent"
                >
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-1 bg-flame"
                  />
                  <span className="font-heading text-xl font-semibold leading-7 transition-colors group-hover:text-accent">
                    {industry.name}
                  </span>
                  {industry.description ? (
                    <span className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                      {industry.description}
                    </span>
                  ) : null}
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                    {dict.common.viewDetail}
                    <ArrowRight aria-hidden className="size-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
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
