import type { Metadata } from "next";
import { RootShell } from "@/components/layout/root-shell";
import { SITE_URL } from "@/lib/env";
import {
  DEFAULT_OG_IMAGE,
  SITE_ICONS,
  SITE_NAME,
} from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Project and seasonal manpower, recruitment process outsourcing, employer of record, and business process outsourcing for companies in Indonesia.",
  applicationName: SITE_NAME,
  icons: SITE_ICONS,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    title: SITE_NAME,
    description:
      "Project and seasonal manpower, recruitment process outsourcing, employer of record, and business process outsourcing for companies in Indonesia.",
    images: [
      { url: DEFAULT_OG_IMAGE, width: 512, height: 512, alt: SITE_NAME },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description:
      "Project and seasonal manpower, recruitment process outsourcing, employer of record, and business process outsourcing for companies in Indonesia.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function LandingRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RootShell lang="en">
      <div className="site-theme flex min-h-full flex-1 flex-col bg-background text-foreground">
        {children}
      </div>
    </RootShell>
  );
}
