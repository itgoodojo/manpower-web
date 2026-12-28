import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export function CtaBand({
  title,
  lead,
  buttonLabel,
  href,
}: {
  title: string;
  lead?: string;
  buttonLabel: string;
  href: string;
}) {
  return (
    <section className="bg-flame text-white dark:bg-[#8f1b12]">
      <Container className="grid gap-8 py-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12">
        <div className="max-w-2xl">
          <h2 className="text-balance font-heading text-2xl font-bold leading-tight tracking-tight sm:text-[2rem]">
            {title}
          </h2>
          {lead ? (
            <p className="mt-3 text-base leading-7 text-white">{lead}</p>
          ) : null}
        </div>
        <Button
          asChild
          size="cta"
          className="shrink-0 bg-navy text-white hover:bg-navy/90 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-flame dark:bg-navy dark:text-white dark:focus-visible:ring-offset-[#8f1b12]"
        >
          <Link href={href}>{buttonLabel}</Link>
        </Button>
      </Container>
    </section>
  );
}
