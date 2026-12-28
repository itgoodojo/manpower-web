import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicList } from "@/lib/api";
import type { LeadType } from "@/lib/types";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { InnerHero } from "@/components/site/inner-hero";
import { LeadForm } from "@/components/site/lead-form";
import { getDictionary } from "@/i18n";
import { isLocale, localePath } from "@/i18n/config";
import { absoluteUrl, buildLocalizedMetadata } from "@/lib/seo";
import { LEAD_TYPE_CODE } from "@/lib/manpower-services";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
} from "@/lib/contact";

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
    path: "/contact",
    title: dict.contact.metaTitle,
    description: dict.contact.metaDescription,
  });
}

async function hasLeadType(): Promise<boolean> {
  try {
    const { items } = await getPublicList<LeadType>("/lead-types");
    return items.some(
      (type) => type.code === LEAD_TYPE_CODE && type.status === "ACTIVE",
    );
  } catch {
    return false;
  }
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const formAvailable = await hasLeadType();
  const sourceUrl = absoluteUrl(localePath(locale, "/contact"));

  return (
    <>
      <InnerHero
        locale={locale}
        crumbs={[{ label: dict.nav.contact }]}
        title={dict.contact.title}
        lead={dict.contact.lead}
      />

      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              {dict.contact.channelsTitle}
            </h2>
            <ul className="mt-5 space-y-5 text-sm">
              <li>
                <span className="block text-muted-foreground">
                  {dict.common.email}
                </span>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="mt-0.5 block break-all font-heading text-lg font-semibold text-primary hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>
              </li>
              <li>
                <span className="block text-muted-foreground">
                  {dict.common.call}
                </span>
                <a
                  href={`tel:${CONTACT_PHONE_TEL}`}
                  className="mt-0.5 block font-heading text-lg font-semibold text-primary hover:underline"
                >
                  {CONTACT_PHONE_DISPLAY}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-semibold">
              {dict.contact.formTitle}
            </h2>
            <div className="mt-6">
              {formAvailable ? (
                <LeadForm sourceUrl={sourceUrl} />
              ) : (
                <div className="border-2 border-dashed border-foreground/30 bg-card p-6">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {dict.contact.form.errors.unavailable}
                  </p>
                  <Button asChild className="mt-4">
                    <Link href={`mailto:${CONTACT_EMAIL}`}>
                      {dict.common.contactUs}
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
