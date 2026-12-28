import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { ProductRecord } from "@/lib/types";
import { AdminFormShell } from "@/components/admin/admin-form-shell";
import { AdminForm } from "@/components/admin/admin-form";
import { createAdmin } from "@/actions/admins";

export const metadata: Metadata = {
  title: "New user",
};

export default async function NewAdminPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (session.role !== "SUPER_ADMIN") redirect("/admin");

  const products = await apiFetch<ProductRecord[]>("/admin/products");

  return (
    <AdminFormShell title="New user" backHref="/admin/admins">
      <AdminForm mode="create" action={createAdmin} products={products} />
    </AdminFormShell>
  );
}
