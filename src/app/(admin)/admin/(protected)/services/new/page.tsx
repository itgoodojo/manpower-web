import type { Metadata } from "next";
import { createService } from "@/actions/services";
import { ServiceForm } from "@/components/admin/service-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "New service",
};

export default function NewServicePage() {
  return (
    <AdminFormShell title="New service" backHref="/admin/services">
      <ServiceForm action={createService} />
    </AdminFormShell>
  );
}
