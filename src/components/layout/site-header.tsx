"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Container } from "@/components/layout/container";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/provider";
import {
  LOCALE_LABELS,
  LOCALES,
  localePath,
  stripLocale,
  switchLocalePath,
} from "@/i18n/config";

const NAV = [
  { href: "/", key: "home" },
  { href: "/services", key: "services" },
  { href: "/industries", key: "industries" },
  { href: "/articles", key: "articles" },
  { href: "/about-us", key: "about" },
  { href: "/faqs", key: "faqs" },
] as const;

export function SiteHeader() {
  const pathname = usePathname() ?? "";
  const { locale, dict } = useI18n();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  const path = stripLocale(pathname);
  const isActive = (href: string) =>
    href === "/" ? path === "/" : path.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-foreground/90 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/90">
      <Container className="flex h-16 items-center justify-between gap-3 lg:h-[72px]">
        <Link
          href={localePath(locale, "/")}
          aria-label={dict.nav.logoAria}
          className="flex shrink-0 items-center"
        >
          <BrandLogo
            alt="Sigma Manpower"
            eager
            className="h-9 w-auto object-contain sm:h-10"
          />
        </Link>

        <nav
          aria-label={dict.nav.primary}
          className="hidden items-center gap-0.5 lg:flex"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={localePath(locale, item.href)}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "px-3 py-2 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "text-foreground underline decoration-flame decoration-2 underline-offset-8"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {dict.nav[item.key]}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <nav
            aria-label={dict.nav.language}
            className="hidden items-center gap-1 font-mono text-[11px] sm:flex"
          >
            {LOCALES.map((code) => (
              <Link
                key={code}
                href={switchLocalePath(pathname, code)}
                aria-current={code === locale ? "true" : undefined}
                className={cn(
                  "border px-1.5 py-1 transition-colors",
                  code === locale
                    ? "border-foreground font-semibold text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {LOCALE_LABELS[code]}
              </Link>
            ))}
          </nav>
          <ThemeToggle label={dict.a11y.toggleTheme} />
          <Button asChild size="default" className="hidden sm:inline-flex">
            <Link href={localePath(locale, "/contact")}>{dict.nav.cta}</Link>
          </Button>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-lg border border-border text-foreground lg:hidden"
            aria-label={dict.nav.toggleMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <X aria-hidden className="size-5" />
            ) : (
              <Menu aria-hidden className="size-5" />
            )}
          </button>
        </div>
      </Container>

      {open ? (
        <div
          id="mobile-menu"
          className="border-t-2 border-foreground/90 bg-background lg:hidden"
        >
          <Container className="flex flex-col py-3">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={localePath(locale, item.href)}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "border-b border-border py-3 text-base font-medium",
                  isActive(item.href)
                    ? "text-accent"
                    : "text-foreground hover:text-accent",
                )}
              >
                {dict.nav[item.key]}
              </Link>
            ))}
            <div className="flex items-center justify-between gap-3 pt-4">
              <nav
                aria-label={dict.nav.language}
                className="flex items-center gap-1 font-mono text-xs"
              >
                {LOCALES.map((code) => (
                  <Link
                    key={code}
                    href={switchLocalePath(pathname, code)}
                    aria-current={code === locale ? "true" : undefined}
                    className={cn(
                      "border px-2 py-1",
                      code === locale
                        ? "border-foreground font-semibold text-foreground"
                        : "border-transparent text-muted-foreground",
                    )}
                  >
                    {LOCALE_LABELS[code]}
                  </Link>
                ))}
              </nav>
              <Button asChild size="default">
                <Link href={localePath(locale, "/contact")}>
                  {dict.nav.cta}
                </Link>
              </Button>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
