"use client";

import { usePathname } from "next/navigation";
import { getDictionary } from "@/i18n";
import { I18nProvider } from "@/i18n/provider";
import type { Locale } from "@/i18n/config";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { NotFoundView } from "@/components/not-found-view";

export function GlobalNotFoundContent({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? "";
  const dict = getDictionary(locale);

  return (
    <I18nProvider locale={locale} dict={dict}>
      <div className="site-theme flex min-h-full flex-1 flex-col bg-background text-foreground">
        <SiteHeader />
        <main id="main-content" className="flex-1">
          <NotFoundView copy={dict.notFound} locale={locale} pathname={pathname} />
        </main>
        <SiteFooter locale={locale} />
      </div>
    </I18nProvider>
  );
}
