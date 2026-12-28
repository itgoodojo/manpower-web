import type { Metadata } from "next";
import { createPage } from "@/actions/pages";
import { PageForm } from "@/components/admin/page-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "New page",
};

export default function NewPagePage() {
  return (
    <AdminFormShell title="New page" backHref="/admin/pages">
      <PageForm action={createPage} />
    </AdminFormShell>
  );
}
