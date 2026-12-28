import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/site/breadcrumb";
import type { Crumb } from "@/lib/schema";
import type { Locale } from "@/i18n/config";

export function InnerHero({
  locale,
  crumbs,
  title,
  lead,
  children,
}: {
  locale: Locale;
  crumbs: Crumb[];
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b-2 border-foreground/90">
      <span
        aria-hidden
        className="hero-grid-light pointer-events-none absolute inset-0 opacity-70"
      />
      <Container className="relative py-10 sm:py-14">
        <Breadcrumb locale={locale} items={crumbs} />
        <h1 className="mt-5 max-w-4xl text-balance font-heading text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl lg:text-[2.75rem]">
          {title}
        </h1>
        {lead ? (
          <p className="mt-4 max-w-[62ch] text-lg leading-8 text-muted-foreground">
            {lead}
          </p>
        ) : null}
        {children}
      </Container>
    </section>
  );
}
