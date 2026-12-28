"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { localePath } from "@/i18n/config";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { locale, dict } = useI18n();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section>
      <Container className="py-16 sm:py-24">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Error
        </p>
        <h1 className="mt-3 text-balance font-heading text-3xl font-bold tracking-tight sm:text-4xl">
          {dict.common.unavailableTitle}
        </h1>
        <p className="mt-3 max-w-[58ch] text-base leading-7 text-muted-foreground">
          {dict.common.unavailableDescription}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button type="button" onClick={reset} size="cta">
            {dict.common.retry}
          </Button>
          <Button asChild variant="outline" size="cta">
            <Link href={localePath(locale, "/")}>{dict.common.backToHome}</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
