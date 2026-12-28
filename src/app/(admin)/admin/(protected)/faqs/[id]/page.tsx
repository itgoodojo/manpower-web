import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, ApiRequestError } from "@/lib/api";
import type { Faq } from "@/lib/types";
import { updateFaq } from "@/actions/faqs";
import { FaqForm } from "@/components/admin/faq-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Edit FAQ",
};

export default async function EditFaqPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let faq: Faq;
  try {
    faq = await apiFetch<Faq>(`/admin/faqs/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && e.status === 404) notFound();
    throw e;
  }

  return (
    <AdminFormShell title="Edit FAQ" backHref="/admin/faqs">
      <FaqForm action={updateFaq.bind(null, id)} initial={faq} />
    </AdminFormShell>
  );
}
