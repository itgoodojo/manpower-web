import type { MetadataRoute } from "next";
import { getPublic, getPublicList } from "@/lib/api";
import type { Article, Industry, Service } from "@/lib/types";
import { LANDING_PAGES } from "@/landing-pages";
import {
  DEFAULT_LOCALE,
  LOCALES,
  localePath,
} from "@/i18n/config";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 300;

const STATIC_PATHS = [
  "/",
  "/about-us",
  "/services",
  "/industries",
  "/articles",
  "/faqs",
  "/contact",
  "/privacy-policy",
];

function localizedEntries(
  path: string,
  lastModified?: string,
  priority = 0.7,
): MetadataRoute.Sitemap {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[locale] = absoluteUrl(localePath(locale, path));
  }
  languages["x-default"] = absoluteUrl(localePath(DEFAULT_LOCALE, path));

  return LOCALES.map((locale) => ({
    url: absoluteUrl(localePath(locale, path)),
    lastModified: lastModified ? new Date(lastModified) : undefined,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : priority,
    alternates: { languages },
  }));
}

async function safeList<T>(path: string): Promise<T[]> {
  try {
    const { items } = await getPublicList<T>(path);
    return items;
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, industries, articles, landingPages] = await Promise.all([
    safeList<Service>("/services?page=1&limit=100"),
    safeList<Industry>("/industries?page=1&limit=100"),
    safeList<Article>("/articles?page=1&limit=100"),
    Promise.all(
      Object.keys(LANDING_PAGES).map(async (slug) => {
        try {
          const page = await getPublic<{ status: string; updatedAt?: string }>(
            `/pages/${slug}`,
          );
          return page.status === "PUBLISHED" ? { slug, page } : null;
        } catch {
          return null;
        }
      }),
    ),
  ]);

  const entries: MetadataRoute.Sitemap = [];

  for (const path of STATIC_PATHS) {
    entries.push(...localizedEntries(path));
  }

  for (const service of services) {
    entries.push(
      ...localizedEntries(`/services/${service.slug}`, service.updatedAt, 0.6),
    );
  }

  for (const industry of industries) {
    entries.push(
      ...localizedEntries(
        `/industries/${industry.slug}`,
        industry.updatedAt,
        0.6,
      ),
    );
  }

  for (const article of articles) {
    entries.push(
      ...localizedEntries(
        `/articles/${article.slug}`,
        article.updatedAt,
        0.5,
      ),
    );
  }

  for (const landing of landingPages) {
    if (!landing) continue;
    entries.push({
      url: absoluteUrl(`/pages/${landing.slug}`),
      lastModified: landing.page.updatedAt
        ? new Date(landing.page.updatedAt)
        : undefined,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return entries;
}
