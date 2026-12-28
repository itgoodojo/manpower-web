import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { formatDateTime, roleLabel } from "@/lib/admin";
import type { AdminUser, ProductRecord } from "@/lib/types";
import { AdminFormShell } from "@/components/admin/admin-form-shell";
import { AdminForm } from "@/components/admin/admin-form";
import { ResetLinkDialog } from "@/components/admin/reset-link-dialog";
import { updateAdmin } from "@/actions/admins";

export const metadata: Metadata = {
  title: "Edit user",
};

export default async function EditAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (session.role !== "SUPER_ADMIN") redirect("/admin");

  const { id } = await params;
  const [admin, products] = await Promise.all([
    apiFetch<AdminUser>(`/admin/users/${id}`),
    apiFetch<ProductRecord[]>("/admin/products"),
  ]);
  const action = updateAdmin.bind(null, id);
  const isSelf = admin.id === session.id;

  return (
    <AdminFormShell title="Edit user" backHref="/admin/admins">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border bg-muted/30 p-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-secondary">{admin.name}</p>
          <p className="truncate text-xs text-muted-foreground">{admin.email}</p>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {roleLabel(admin.role)}
            {admin.product ? ` · ${admin.product.code}` : " · All products"} · Last
            sign-in {formatDateTime(admin.lastLoginAt)}
          </p>
          {admin.mustChangePassword ? (
            <p className="mt-2 inline-flex rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:text-amber-300">
              Must change password at next sign-in
            </p>
          ) : null}
        </div>
        <ResetLinkDialog admin={admin} />
      </div>

      <AdminForm
        mode="edit"
        action={action}
        initial={admin}
        products={products}
        isSelf={isSelf}
      />
    </AdminFormShell>
  );
}
