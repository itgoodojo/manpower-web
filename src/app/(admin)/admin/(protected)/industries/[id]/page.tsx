import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, ApiRequestError } from "@/lib/api";
import type { Industry } from "@/lib/types";
import { updateIndustry } from "@/actions/industries";
import { IndustryForm } from "@/components/admin/industry-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Edit industry",
};

export default async function EditIndustryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let industry: Industry;
  try {
    industry = await apiFetch<Industry>(`/admin/industries/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && e.status === 404) notFound();
    throw e;
  }

  return (
    <AdminFormShell title="Edit industry" backHref="/admin/industries">
      <IndustryForm
        action={updateIndustry.bind(null, id)}
        initial={industry}
      />
    </AdminFormShell>
  );
}
