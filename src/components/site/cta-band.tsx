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
      <Container className="flex flex-col gap-6 py-12 sm:py-14 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="max-w-2xl">
          <h2 className="text-balance font-heading text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
            {title}
          </h2>
          {lead ? (
            <p className="mt-3 text-base leading-7 text-white/90">{lead}</p>
          ) : null}
        </div>
        <Button
          asChild
          size="cta"
          className="shrink-0 bg-navy text-white hover:bg-navy/90 dark:bg-navy dark:text-white"
        >
          <Link href={href}>{buttonLabel}</Link>
        </Button>
      </Container>
    </section>
  );
}
