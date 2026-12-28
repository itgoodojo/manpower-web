"use client";

import { usePathname } from "next/navigation";

const LABELS: Record<string, string> = {
  "": "Dashboard",
  articles: "Articles",
  pages: "Pages",
  services: "Services",
  industries: "Industries",
  faqs: "FAQs",
  media: "Media",
  account: "Account",
  admins: "Users",
  products: "Products",
  activity: "Activity",
  panduan: "Panduan",
};

/** Shows the current admin section (and New/Edit) in the top bar. */
export function AdminTopbarTitle() {
  const pathname = usePathname();
  const parts = (pathname ?? "")
    .replace(/^\/admin\/?/, "")
    .split("/")
    .filter(Boolean);
  const root = parts[0] ?? "";
  const base = LABELS[root] ?? "Dashboard";
  const sub = parts.length > 1 ? (parts[1] === "new" ? "New" : "Edit") : null;

  return (
    <span className="flex items-center gap-2 text-sm">
      <span className="font-medium text-foreground">{base}</span>
      {sub ? (
        <>
          <span aria-hidden className="text-muted-foreground/40">
            /
          </span>
          <span className="text-muted-foreground">{sub}</span>
        </>
      ) : null}
    </span>
  );
}
