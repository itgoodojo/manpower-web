import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, ApiRequestError } from "@/lib/api";
import type { Service } from "@/lib/types";
import { updateService } from "@/actions/services";
import { ServiceForm } from "@/components/admin/service-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Edit service",
};

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let service: Service;
  try {
    service = await apiFetch<Service>(`/admin/services/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && e.status === 404) notFound();
    throw e;
  }

  return (
    <AdminFormShell title="Edit service" backHref="/admin/services">
      <ServiceForm action={updateService.bind(null, id)} initial={service} />
    </AdminFormShell>
  );
}
