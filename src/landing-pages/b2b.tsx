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
          <Container className="grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <h1 className="text-balance font-heading text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
                {page.title}
              </h1>
              <p className="mt-5 max-w-[58ch] text-lg leading-8 text-muted-foreground">
                {page.seoDescription ??
                  "Project and seasonal teams, RPO, employer of record, and BPO for companies that need the work to keep moving."}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="cta">
                  <Link href="#enquiry">
                    <Mail className="size-4" />
                    {dict.home.heroCtaPrimary}
                  </Link>
                </Button>
                <Button asChild variant="outline" size="cta">
                  <Link href="#models">
                    {dict.home.heroCtaSecondary}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="border-2 border-foreground bg-card shadow-[8px_8px_0_0_var(--flame)]">
              <div className="bg-navy px-4 py-3 text-white">
                <p className="font-heading text-base font-semibold">
                  {dict.home.boardTitle}
                </p>
              </div>
              <ul>
                {dict.home.models.map((model) => (
                  <li
                    key={model.title}
                    className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-border px-4 py-3.5 last:border-b-0"
                  >
                    <span className="text-sm font-semibold leading-5">
                      {model.title}
                    </span>
                    <span className="border border-foreground/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]">
                      {model.tag}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="border-t-2 border-foreground bg-flame-soft px-4 py-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em]">
                  {dict.home.boardSteps.join(" → ")}
                </p>
              </div>
            </div>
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
                    <span className="shrink-0 border border-foreground/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]">
                      {model.tag}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {model.summary}
                  </p>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        <section className="border-b-2 border-foreground/90 bg-card py-14 sm:py-20">
          <Container>
            <h2 className="text-balance font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              {dict.home.processTitle}
            </h2>
            <p className="mt-3 max-w-[62ch] text-base leading-7 text-muted-foreground">
              {dict.home.processLead}
            </p>
            <div className="mt-8">
              <ProcessTimeline steps={dict.home.steps} />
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
            <Link href="/en" className="transition-colors hover:text-white">
              Main site
            </Link>
            <Link
              href="/en/privacy-policy"
              className="transition-colors hover:text-white"
            >
              {dict.footer.privacy}
            </Link>
          </div>
        </Container>
      </footer>
    </I18nProvider>
  );
}
