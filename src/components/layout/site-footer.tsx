import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { BRAND_LOGO } from "@/components/layout/brand-logo";
import { Container } from "@/components/layout/container";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
} from "@/lib/contact";
import { getDictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";

const footerLink =
  "rounded-sm text-white/80 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy";

export function SiteFooter({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const year = new Date().getFullYear();

  const explore = [
    { href: "/", label: dict.nav.home },
    { href: "/about-us", label: dict.nav.about },
    { href: "/services", label: dict.nav.services },
    { href: "/industries", label: dict.nav.industries },
    { href: "/articles", label: dict.nav.articles },
    { href: "/faqs", label: dict.nav.faqs },
  ];

  return (
    <footer className="border-t-4 border-flame bg-navy text-secondary-foreground">
      <Container className="grid items-start gap-10 py-12 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link
            href={localePath(locale, "/")}
            aria-label={dict.nav.logoAria}
            className="inline-flex rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-navy"
          >
            <Image
              src={BRAND_LOGO.horizontalDark}
              alt="Sigma Manpower"
              width={1100}
              height={404}
              className="h-9 w-auto"
            />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/80">
            {dict.footer.description}
          </p>
        </div>

        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/70">
            {dict.footer.explore}
          </p>
          <ul className="mt-3 space-y-2.5 text-sm">
            {explore.map((item) => (
              <li key={item.href}>
                <Link
                  href={localePath(locale, item.href)}
                  className={footerLink}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/70">
            {dict.footer.contact}
          </p>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className={footerLink}>
                {CONTACT_EMAIL}
              </a>
            </li>
            <li>
              <a href={`tel:${CONTACT_PHONE_TEL}`} className={footerLink}>
                {CONTACT_PHONE_DISPLAY}
              </a>
            </li>
            <li>
              <Link
                href={localePath(locale, "/contact")}
                className="inline-flex items-center gap-1.5 rounded-sm font-semibold text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
              >
                {dict.nav.cta} <ArrowRight aria-hidden className="size-4" />
              </Link>
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/15">
        <Container className="flex flex-col gap-2 py-5 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} Sigma Talenta Group. {dict.footer.rights}
          </p>
          <Link
            href={localePath(locale, "/privacy-policy")}
            className={footerLink}
          >
            {dict.footer.privacy}
          </Link>
        </Container>
      </div>
    </footer>
  );
}
