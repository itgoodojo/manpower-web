import type { Metadata } from "next";
import { headers } from "next/headers";
import { RootShell } from "@/components/layout/root-shell";
import { ThemeProvider } from "@/components/theme-provider";
import { GlobalNotFoundContent } from "@/components/global-not-found-content";
import { getDictionary } from "@/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";
import { SITE_URL } from "@/lib/env";
import { SITE_NAME } from "@/lib/seo";

async function requestLocale(): Promise<Locale> {
  const h = await headers();
  const first = (h.get("x-pathname") ?? "").split("/")[1] ?? "";
  return isLocale(first) ? first : DEFAULT_LOCALE;
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await requestLocale();
  const copy = getDictionary(locale).notFound;
  return {
    metadataBase: new URL(SITE_URL),
    title: `${copy.metaTitle} | ${SITE_NAME}`,
    description: copy.lead,
    robots: { index: false, follow: true },
  };
}

export default async function GlobalNotFound() {
  const locale = await requestLocale();

  return (
    <RootShell lang={locale}>
      <ThemeProvider>
        <GlobalNotFoundContent locale={locale} />
      </ThemeProvider>
    </RootShell>
  );
}
