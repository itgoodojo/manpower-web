import type { Metadata } from "next";
import { RootShell } from "@/components/layout/root-shell";
import { ThemeProvider } from "@/components/theme-provider";
import { SITE_URL } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Admin — Sigma Talenta Manpower",
    template: "%s | Admin — Sigma Talenta Manpower",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RootShell lang="en">
      <ThemeProvider>
        <div className="admin-theme flex min-h-full flex-1 flex-col bg-background text-foreground">
          {children}
        </div>
      </ThemeProvider>
    </RootShell>
  );
}
