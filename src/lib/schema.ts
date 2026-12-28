import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";

const LOGO_URL = absoluteUrl("/brand/manpower/logo-512.png");
const EMAIL = "solutions@sigma-talenta.com";
const PHONE = "+6281770809009";

export const ORGANIZATION_ID = absoluteUrl("/#organization");

export function organizationSchema(locale: Locale, dict: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: absoluteUrl(localePath(locale, "/")),
    logo: {
      "@type": "ImageObject",
      url: LOGO_URL,
    },
    description: dict.meta.description,
    email: EMAIL,
    telephone: PHONE,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: PHONE,
        email: EMAIL,
        contactType: "customer service",
        availableLanguage: ["en", "id"],
      },
    ],
  };
}

export interface Crumb {
  label: string;
  /** App path without locale prefix; omit for the current page. */
  href?: string;
}

export function breadcrumbSchema(
  crumbs: Crumb[],
  locale: Locale,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      ...(crumb.href
        ? { item: absoluteUrl(localePath(locale, crumb.href)) }
        : {}),
    })),
  };
}

export function articleSchema({
  locale,
  path,
  title,
  description,
  image,
  datePublished,
  dateModified,
  authorName,
}: {
  locale: Locale;
  path: string;
  title: string;
  description?: string | null;
  image?: string | null;
  datePublished?: string | null;
  dateModified?: string | null;
  authorName?: string | null;
}) {
  const url = absoluteUrl(localePath(locale, path));
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: description ?? undefined,
    image: image ? [image] : undefined,
    datePublished: datePublished ?? undefined,
    dateModified: dateModified ?? datePublished ?? undefined,
    inLanguage: locale,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: authorName
      ? { "@type": "Person", name: authorName }
      : { "@type": "Organization", name: SITE_NAME, "@id": ORGANIZATION_ID },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      "@id": ORGANIZATION_ID,
      logo: { "@type": "ImageObject", url: LOGO_URL },
    },
  };
}

export function serviceSchema({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale;
  path: string;
  title: string;
  description?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: title,
    description: description ?? undefined,
    url: absoluteUrl(localePath(locale, path)),
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      "@id": ORGANIZATION_ID,
      url: absoluteUrl(localePath(locale, "/")),
    },
    areaServed: { "@type": "Country", name: "Indonesia" },
  };
}

export function webPageSchema({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale;
  path: string;
  title: string;
  description?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description: description ?? undefined,
    url: absoluteUrl(localePath(locale, path)),
    inLanguage: locale,
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: absoluteUrl(localePath(locale, "/")),
    },
  };
}
