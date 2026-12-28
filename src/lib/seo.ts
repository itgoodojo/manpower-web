import type { Metadata } from "next";
import { SITE_URL } from "@/lib/env";
import {
  DEFAULT_LOCALE,
  LOCALES,
  localePath,
  type Locale,
} from "@/i18n/config";
import type { Dictionary } from "@/i18n";

export const SITE_NAME = "Sigma Talenta Manpower";
export const DEFAULT_OG_IMAGE = "/android-chrome-512x512.png";

export const SITE_ICONS: Metadata["icons"] = {
  icon: [
    { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
  ],
  apple: "/apple-touch-icon.png",
};

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return new URL(normalized, SITE_URL).toString();
}

/** Subset of CMS entity fields that feed SEO (API guide §9). */
export interface SeoEntity {
  title?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  canonicalUrl?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  robotsIndex?: boolean;
}

function languageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[locale] = localePath(locale, path);
  }
  languages["x-default"] = localePath(DEFAULT_LOCALE, path);
  return languages;
}

function openGraphLocale(locale: Locale): string {
  return locale === "id" ? "id_ID" : "en_US";
}

export function buildRootMetadata(
  locale: Locale,
  dict: Dictionary,
): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: dict.meta.title,
      template: `%s | ${dict.meta.title}`,
    },
    description: dict.meta.description,
    applicationName: SITE_NAME,
    icons: SITE_ICONS,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: openGraphLocale(locale),
      title: dict.meta.title,
      description: dict.meta.description,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 512,
          height: 512,
          alt: SITE_NAME,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

interface LocalizedMetadataInput {
  locale: Locale;
  /** App path without locale prefix, e.g. "/services/my-slug". */
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
  /** When true the title is rendered without the root template suffix. */
  absoluteTitle?: boolean;
  image?: string | null;
}

export function buildLocalizedMetadata({
  locale,
  path,
  title,
  description,
  type = "website",
  absoluteTitle = false,
  image,
}: LocalizedMetadataInput): Metadata {
  const canonical = localePath(locale, path);
  const images = image ? [image] : [DEFAULT_OG_IMAGE];

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical,
      languages: languageAlternates(path),
    },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: openGraphLocale(locale),
      title,
      description,
      url: canonical,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images,
    },
  };
}

interface BuildMetadataOptions {
  /** When set, the page is locale-prefixed and gets canonical + hreflang. */
  locale?: Locale;
  path?: string;
  type?: "website" | "article";
}

/**
 * Build Next Metadata from BE-provided SEO fields, falling back to static text.
 * Used by landing pages (no locale) and localized CMS detail pages.
 */
export function buildMetadata(
  entity: SeoEntity,
  fallback: { title: string; description: string },
  options?: BuildMetadataOptions,
): Metadata {
  const index = entity.robotsIndex ?? true;
  const title = entity.seoTitle || entity.title || fallback.title;
  const description = entity.seoDescription || fallback.description;
  const ogTitle =
    entity.ogTitle || entity.seoTitle || entity.title || fallback.title;
  const ogDescription =
    entity.ogDescription || entity.seoDescription || fallback.description;

  if (options?.locale && options.path) {
    const base = buildLocalizedMetadata({
      locale: options.locale,
      path: options.path,
      title,
      description,
      type: options.type ?? "website",
      image: entity.ogImage,
    });

    return {
      ...base,
      openGraph: {
        ...(base.openGraph ?? {}),
        title: ogTitle,
        description: ogDescription,
        ...(entity.ogImage ? { images: [entity.ogImage] } : {}),
      },
      robots: { index, follow: index },
    };
  }

  return {
    title,
    description,
    alternates: { canonical: entity.canonicalUrl || undefined },
    openGraph: {
      type: options?.type ?? "website",
      siteName: SITE_NAME,
      title: ogTitle,
      description: ogDescription,
      images: entity.ogImage ? [entity.ogImage] : [DEFAULT_OG_IMAGE],
      url: entity.canonicalUrl || undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: entity.ogImage ? [entity.ogImage] : [DEFAULT_OG_IMAGE],
    },
    robots: { index, follow: index },
  };
}
