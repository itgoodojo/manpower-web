"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Container } from "@/components/layout/container";
import { LottieVisual } from "@/components/lottie-visual";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { SITE_NAME } from "@/lib/seo";

export function NotFoundView({
  copy,
  locale,
  pathname,
  standalone = false,
}: {
  copy: Dictionary["notFound"];
  locale: Locale;
  pathname?: string;
  standalone?: boolean;
}) {
  const hookPathname = usePathname();
  const currentPath = pathname ?? hookPathname ?? "/";

  useEffect(() => {
    const id = window.setTimeout(() => {
      document.title = `${copy.metaTitle} | ${SITE_NAME}`;
    }, 60);
    return () => window.clearTimeout(id);
  }, [copy.metaTitle]);

  return (
    <>
      {standalone ? (
        <header className="border-b-2 border-foreground/90">
          <Container className="flex h-16 items-center">
            <Link
              href={localePath(locale, "/")}
              aria-label="Sigma Manpower home"
              className="flex items-center"
            >
              <BrandLogo
                alt="Sigma Manpower"
                eager
                className="h-9 w-auto object-contain sm:h-10"
              />
            </Link>
          </Container>
        </header>
      ) : null}

      <section>
        <Container className="grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="nf-stamp w-fit font-mono text-xs uppercase tracking-[0.2em] text-accent">
              {copy.code}
            </p>
            <h1 className="mt-3 text-balance font-heading text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl lg:text-[2.75rem]">
              {copy.title}
            </h1>
            <p className="mt-4 max-w-[58ch] text-lg leading-8 text-muted-foreground">
              {copy.lead}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                {copy.pathLabel}
              </span>
              <code className="max-w-full break-all border border-foreground/40 bg-card px-2.5 py-1 font-mono text-xs">
                {currentPath}
              </code>
            </div>

            <div className="mt-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                {copy.quickTitle}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {copy.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={localePath(locale, link.href)}
                      className="inline-flex h-10 items-center gap-1.5 border border-foreground/40 bg-card px-4 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
                    >
                      {link.label}
                      <ArrowRight aria-hidden className="size-3.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-2 border-foreground bg-card shadow-[6px_6px_0_0_var(--flame)]">
            <div className="flex items-center justify-between bg-navy px-4 py-3 text-white">
              <p className="font-heading text-base font-semibold">
                {copy.code}
              </p>
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/70">
                {copy.metaTitle}
              </span>
            </div>
            <div className="relative overflow-hidden bg-card px-4 py-8">
              <span
                aria-hidden
                className="nf-spin-slow pointer-events-none absolute inset-0 m-auto size-[236px] rounded-full border border-dashed border-foreground/20"
              />
              <span aria-hidden className="nf-scan pointer-events-none absolute inset-0" />
              <div className="relative flex justify-center">
                <LottieVisual className="h-[200px] w-[300px]" />
              </div>
            </div>
            <div className="border-t-2 border-foreground bg-flame-soft px-4 py-3">
              <Link
                href={localePath(locale, "/")}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-foreground hover:text-accent"
              >
                {copy.backHome}
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
