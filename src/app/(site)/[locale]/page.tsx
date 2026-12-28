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

  return (
    <>
      <section className="border-b-2 border-foreground/90">
        <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] lg:gap-14 lg:py-24">
          <div className="flex flex-col justify-center">
            <h1 className="text-balance font-heading text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.5rem]">
              {dict.home.heroTitle}
            </h1>
            <p className="mt-6 max-w-[60ch] text-lg leading-8 text-muted-foreground">
              {dict.home.heroLead}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="cta">
                <Link href={localePath(locale, "/contact")}>
                  <Mail className="size-4" />
                  {dict.home.heroCtaPrimary}
                </Link>
              </Button>
              <Button asChild size="cta" variant="outline">
                <Link href={localePath(locale, "/services")}>
                  {dict.home.heroCtaSecondary}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="self-center">
            <OperationsBoard
              dict={dict}
              locale={locale}
              linkedSlugs={linkedSlugs}
            />
          </div>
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
                  bpoLane={dict.home.bpoLane}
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
              />
            </div>
          )}
        </Container>
      </section>

      <section className="border-b-2 border-foreground/90 bg-card py-14 sm:py-20">
        <Container>
          <SectionHeading
            title={dict.home.processTitle}
            lead={dict.home.processLead}
          />
          <div className="mt-8">
            <ProcessTimeline steps={dict.home.steps} />
          </div>
        </Container>
      </section>

      <section className="border-b-2 border-foreground/90 py-14 sm:py-20">
        {industries.length > 0 ? (
          <SectorMarquee industries={industries} />
        ) : null}
        <Container className={industries.length > 0 ? "pt-10" : undefined}>
          <SectionHeading
            title={dict.home.sectorsTitle}
            lead={dict.home.sectorsLead}
          />
          <TagGroups dict={dict} />
        </Container>
      </section>

      {clients.length > 0 ? (
        <section className="border-b-2 border-foreground/90 bg-card py-14 sm:py-20">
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
                    loading="eager"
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
        <section className="border-b-2 border-foreground/90 bg-card py-14 sm:py-20">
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
