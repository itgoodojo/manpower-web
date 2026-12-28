import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { InnerHero } from "@/components/site/inner-hero";
import { getDictionary } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";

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
    path: "/privacy-policy",
    title: dict.privacy.metaTitle,
    description: dict.privacy.intro,
  });
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <InnerHero
        locale={locale}
        crumbs={[{ label: dict.privacy.title }]}
        title={dict.privacy.title}
      >
        <p className="mt-4 font-mono text-xs text-muted-foreground">
          {dict.privacy.updatedLabel}: {dict.privacy.updated}
        </p>
      </InnerHero>

      <Container className="py-12 sm:py-16">
        <div className="max-w-3xl">
          <p className="text-base leading-7 text-foreground/80">
            {dict.privacy.intro}
          </p>
          <div className="mt-10 space-y-8">
            {dict.privacy.sections.map((section) => (
              <section
                key={section.heading}
                className="border-t-2 border-foreground/90 pt-5"
              >
                <h2 className="font-heading text-xl font-semibold">
                  {section.heading}
                </h2>
                <div className="mt-2 space-y-3">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-sm leading-7 text-muted-foreground"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
