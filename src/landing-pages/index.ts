import type { ComponentType } from "react";
import type { LandingPage } from "@/lib/types";
import B2bLanding from "@/landing-pages/b2b";

export type LandingPageComponent = ComponentType<{ page: LandingPage }>;

/**
 * slug -> hand-coded landing page component. Add one entry per landing page;
 * the slug must match the CMS LandingPage.slug for the MANPOWER product.
 */
export const LANDING_PAGES: Record<string, LandingPageComponent> = {
  b2b: B2bLanding,
};

export type LandingSlug = keyof typeof LANDING_PAGES;
