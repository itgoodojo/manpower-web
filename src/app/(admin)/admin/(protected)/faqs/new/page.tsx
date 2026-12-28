import type { Metadata } from "next";
import { createFaq } from "@/actions/faqs";
import { FaqForm } from "@/components/admin/faq-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "New FAQ",
};

export default function NewFaqPage() {
  return (
    <AdminFormShell title="New FAQ" backHref="/admin/faqs">
      <FaqForm action={createFaq} />
    </AdminFormShell>
  );
}
