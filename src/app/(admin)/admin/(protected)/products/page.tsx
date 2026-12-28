import type { Metadata } from "next";
import { Info } from "lucide-react";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { ProductRecord } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/admin/status-badge";

export const metadata: Metadata = {
  title: "Products",
};

/**
 * Read-only view. Product metadata and availability are managed at the Sigma
 * Talenta Group level (central admin console / central API), not from this
 * brand console.
 */
export default async function AdminProductsPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (session.role !== "SUPER_ADMIN") redirect("/admin");

  const products = await apiFetch<ProductRecord[]>("/admin/products");

  return (
    <div>
      <PageHeader
        title="Products"
        description="The product sites served by one API. This page is read-only — product metadata and availability are managed by Sigma Talenta Group in the central console."
      />

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm leading-6 text-muted-foreground">
        <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
        <p>
          Produk diurus di level <span className="font-medium text-foreground">Sigma
          Talenta Group</span> (admin pusat / API pusat). Perubahan nama, domain,
          deskripsi, atau status brand tidak bisa dilakukan dari console situs ini.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {products.map((product) => (
          <article
            key={product.id}
            className="relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(16,42,76,0.04)]"
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-flame/80" />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-foreground">
                    {product.code}
                  </span>
                  <StatusBadge status={product.status} />
                </div>
                <h2 className="font-heading mt-2 text-lg font-semibold text-secondary">
                  {product.name}
                </h2>
                <p className="mt-0.5 break-all font-mono text-xs text-muted-foreground">
                  {product.domain ?? "No domain set"}
                </p>
              </div>
            </div>

            <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-6 text-muted-foreground">
              {product.description || "No description yet."}
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border/70 pt-4 text-xs sm:grid-cols-3">
              {[
                ["Users", product.adminsCount],
                ["Articles", product.articlesCount],
                ["Pages", product.pagesCount],
                ["Services", product.servicesCount],
                ["Industries", product.industriesCount],
                ["FAQs", product.faqsCount],
                ["Media", product.mediaCount],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex items-baseline justify-between gap-2">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium tabular-nums text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
