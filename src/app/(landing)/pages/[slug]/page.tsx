import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublic } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";
import type { LandingPage } from "@/lib/types";
import { LANDING_PAGES } from "@/landing-pages";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const page = await getPublic<LandingPage>(`/pages/${slug}`);
    return buildMetadata(page, {
      title: page.title,
      description: page.seoDescription ?? "",
    });
  } catch {
    return { title: "Page not found" };
  }
}

export default async function LandingRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const Component = LANDING_PAGES[slug];
  if (!Component) notFound();

  let page: LandingPage | null;
  try {
    page = await getPublic<LandingPage>(`/pages/${slug}`);
  } catch {
    page = null;
  }
  if (!page || page.status !== "PUBLISHED") notFound();

  return <Component page={page} />;
}
