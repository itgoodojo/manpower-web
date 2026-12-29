import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, Mail } from "lucide-react";
import { getPublicList } from "@/lib/api";
import type { Article, Client, Faq, Industry, Service } from "@/lib/types";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/site/section-heading";
import { OperationsBoard } from "@/components/site/operations-board";
import { EngagementCard } from "@/components/site/engagement-card";
import { ProcessTimeline } from "@/components/site/process-timeline";
import { SectorMarquee } from "@/components/site/sector-marquee";
import { TagGroups } from "@/components/site/tag-groups";
import { ArticleRows } from "@/components/site/article-rows";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { CtaBand } from "@/components/site/cta-band";
import { SiteEmpty } from "@/components/site/site-empty";
import { getDictionary } from "@/i18n";
import { isLocale, localePath } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { mediaUrl } from "@/lib/media";

export const revalidate = 60;

async function list<T>(path: string): Promise<T[]> {
  try {
    return (await getPublicList<T>(path)).items;
  } catch {
    return [];
  }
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
    path: "/",
    title: dict.meta.title,
    description: dict.meta.description,
    absoluteTitle: true,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const [services, industries, articles, faqs, clients] = await Promise.all([
    list<Service>("/services?page=1&limit=100"),
    list<Industry>("/industries?page=1&limit=100"),
    list<Article>("/articles?page=1&limit=3"),
    list<Faq>("/faqs?page=1&limit=6"),
    list<Client>("/clients?page=1&limit=100"),
  ]);

  const linkedSlugs = new Set(services.map((service) => service.slug));
  const hasSectors = industries.length > 0;

  return (
    <>
      <section className="border-b-2 border-foreground/90">
        <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:items-center lg:gap-14 lg:py-20">
          <div>
            <h1 className="max-w-[20ch] text-balance font-heading text-[2.5rem] font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.25rem]">
              {dict.home.heroTitle}
            </h1>
            <p className="mt-6 max-w-[58ch] text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              {dict.home.heroLead}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Button asChild size="cta">
                <Link href={localePath(locale, "/contact")}>
                  <Mail className="size-4" />
                  {dict.home.heroCtaPrimary}
                </Link>
              </Button>
              <Link
                href={localePath(locale, "/services")}
                className="inline-flex h-11 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {dict.home.heroCtaSecondary}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          </div>

          <OperationsBoard
            dict={dict}
            locale={locale}
            linkedSlugs={linkedSlugs}
          />
        </Container>
      </section>

      <section className="border-b-2 border-foreground/90 py-14 sm:py-20">
        <Container>
          <SectionHeading
            title={dict.home.modelsTitle}
            lead={dict.home.modelsLead}
          />
          {services.length > 0 ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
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
          ) : (
            <div className="mt-8">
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
            </div>
          )}
        </Container>
      </section>

      <section className="border-b-2 border-foreground/90 py-14 sm:py-20">
        <Container>
          <SectionHeading
            title={dict.home.processTitle}
            lead={dict.home.processLead}
          />
          <div className="mt-8">
            <ProcessTimeline
              steps={dict.home.steps}
              labels={{
                tablist: dict.home.processTitle,
                previous: dict.common.previous,
                next: dict.common.next,
                pause: dict.common.pauseAutoplay,
                play: dict.common.playAutoplay,
              }}
            />
          </div>
        </Container>
      </section>

      <section
        className={
          hasSectors
            ? "border-b-2 border-foreground/90 pb-14 sm:pb-20"
            : "border-b-2 border-foreground/90 py-14 sm:py-20"
        }
      >
        {hasSectors ? (
          <SectorMarquee industries={industries} locale={locale} />
        ) : null}
        <Container className={hasSectors ? "pt-12 sm:pt-16" : undefined}>
          <SectionHeading
            title={
              hasSectors
                ? dict.home.sectorsTitle
                : dict.home.rolesProcessesTitle
            }
            lead={
              hasSectors ? dict.home.sectorsLead : dict.home.rolesProcessesLead
            }
          />
          <TagGroups dict={dict} locale={locale} industries={industries} />
        </Container>
      </section>

      {clients.length > 0 ? (
        <section className="border-b-2 border-foreground/90 py-14 sm:py-20">
          <Container>
            <SectionHeading title={dict.home.clientsTitle} />
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {clients.map((client) => (
                <li
                  key={client.id}
                  className="flex h-24 items-center justify-center border border-border bg-white p-4"
                >
                  <Image
                    src={mediaUrl(client.logoUrl)}
                    alt={client.name}
                    width={180}
                    height={72}
                    className="max-h-14 w-auto object-contain"
                  />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {articles.length > 0 ? (
        <section className="border-b-2 border-foreground/90 py-14 sm:py-20">
          <Container>
            <SectionHeading
              title={dict.home.articlesTitle}
              lead={dict.home.articlesLead}
              action={{
                href: localePath(locale, "/articles"),
                label: dict.home.articlesAll,
              }}
            />
            <div className="mt-8">
              <ArticleRows articles={articles} locale={locale} dict={dict} />
            </div>
          </Container>
        </section>
      ) : null}

      {faqs.length > 0 ? (
        <section className="border-b-2 border-foreground/90 py-14 sm:py-20">
          <Container className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeading
                title={dict.home.faqTitle}
                lead={dict.home.faqLead}
                action={{
                  href: localePath(locale, "/faqs"),
                  label: dict.home.faqAll,
                }}
              />
            </div>
            <FaqAccordion faqs={faqs} />
          </Container>
        </section>
      ) : null}

      <CtaBand
        title={dict.home.ctaTitle}
        lead={dict.home.ctaLead}
        buttonLabel={dict.home.ctaButton}
        href={localePath(locale, "/contact")}
      />
    </>
  );
}
