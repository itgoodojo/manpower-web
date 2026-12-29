import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Mail } from "lucide-react";
import type { LandingPage, LeadType } from "@/lib/types";
import { getDictionary } from "@/i18n";
import { I18nProvider } from "@/i18n/provider";
import { BRAND_LOGO } from "@/components/layout/brand-logo";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { LeadForm } from "@/components/site/lead-form";
import { OperationsBoard } from "@/components/site/operations-board";
import { ProcessTimeline } from "@/components/site/process-timeline";
import { getPublicList } from "@/lib/api";
import { LEAD_TYPE_CODE } from "@/lib/manpower-services";
import { SITE_URL } from "@/lib/env";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
} from "@/lib/contact";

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

export default async function B2bLanding({ page }: { page: LandingPage }) {
  const dict = getDictionary("en");
  const formAvailable = await hasLeadType();
  const sourceUrl = `${SITE_URL}/pages/${page.slug}`;

  return (
    <I18nProvider locale="en" dict={dict}>
      <header className="border-b-2 border-foreground/90">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/en"
            aria-label={dict.nav.logoAria}
            className="flex shrink-0 items-center"
          >
            <Image
              src={BRAND_LOGO.horizontal}
              alt="Sigma Manpower"
              width={1100}
              height={404}
              loading="eager"
              className="h-9 w-auto sm:h-10"
            />
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <Link
              href="/en"
              className="hidden text-muted-foreground transition-colors hover:text-foreground sm:inline"
            >
              Main site
            </Link>
            <Button asChild size="default">
              <Link href="#enquiry">{dict.home.heroCtaPrimary}</Link>
            </Button>
          </div>
        </Container>
      </header>

      <main className="flex-1">
        <section className="border-b-2 border-foreground/90">
          <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:items-center lg:gap-14 lg:py-20">
            <div>
              <h1 className="max-w-[20ch] text-balance font-heading text-[2.5rem] font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.25rem]">
                {page.title}
              </h1>
              <p className="mt-6 max-w-[58ch] text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {page.seoDescription ??
                  "Project and seasonal teams, RPO, employer of record, and BPO for companies that need the work to keep moving."}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Button asChild size="cta">
                  <Link href="#enquiry">
                    <Mail className="size-4" />
                    {dict.home.heroCtaPrimary}
                  </Link>
                </Button>
                <Link
                  href="#models"
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-foreground transition-colors hover:text-accent"
                >
                  {dict.home.heroCtaSecondary}
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </div>
            </div>

            <OperationsBoard dict={dict} locale="en" />
          </Container>
        </section>

        <section id="models" className="border-b-2 border-foreground/90 py-14 sm:py-20">
          <Container>
            <h2 className="text-balance font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              {dict.home.modelsTitle}
            </h2>
            <p className="mt-3 max-w-[62ch] text-base leading-7 text-muted-foreground">
              {dict.home.modelsLead}
            </p>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2">
              {dict.home.models.map((model) => (
                <li
                  key={model.title}
                  className="relative border-2 border-foreground/90 bg-card p-6 pt-7"
                >
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-1 bg-flame"
                  />
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-heading text-xl font-semibold leading-7">
                      {model.title}
                    </h3>
                    <span className="shrink-0 border border-foreground/40 px-2 py-1 font-mono text-[11px] uppercase leading-none tracking-[0.04em]">
                      {model.tag}
                    </span>
                  </div>
                  <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
                    {model.summary}
                  </p>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        <section className="border-b-2 border-foreground/90 py-14 sm:py-20">
          <Container>
            <h2 className="text-balance font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              {dict.home.processTitle}
            </h2>
            <p className="mt-3 max-w-[62ch] text-base leading-7 text-muted-foreground">
              {dict.home.processLead}
            </p>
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

        <section id="enquiry" className="border-b-2 border-foreground/90 py-14 sm:py-20">
          <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div>
              <h2 className="text-balance font-heading text-3xl font-bold tracking-tight sm:text-4xl">
                {dict.contact.formTitle}
              </h2>
              <p className="mt-3 max-w-[46ch] text-base leading-7 text-muted-foreground">
                {dict.contact.lead}
              </p>
              <dl className="mt-6 space-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">{dict.common.email}</dt>
                  <dd>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{dict.common.call}</dt>
                  <dd>
                    <a
                      href={`tel:${CONTACT_PHONE_TEL}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {CONTACT_PHONE_DISPLAY}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
            <div className="border-2 border-foreground/90 bg-card p-6">
              {formAvailable ? (
                <LeadForm sourceUrl={sourceUrl} />
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  {dict.contact.form.errors.unavailable}
                </p>
              )}
            </div>
          </Container>
        </section>
      </main>

      <footer className="border-t-4 border-flame bg-navy text-white">
        <Container className="flex flex-col gap-3 py-6 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Sigma Talenta Group.{" "}
            {dict.footer.rights}
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/en"
              className="rounded-sm transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
            >
              Main site
            </Link>
            <Link
              href="/en/privacy-policy"
              className="rounded-sm transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
            >
              {dict.footer.privacy}
            </Link>
          </div>
        </Container>
      </footer>
    </I18nProvider>
  );
}
