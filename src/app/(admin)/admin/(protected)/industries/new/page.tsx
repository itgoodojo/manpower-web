import type { Metadata } from "next";
import { createIndustry } from "@/actions/industries";
import { IndustryForm } from "@/components/admin/industry-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "New industry",
};

export default function NewIndustryPage() {
  return (
    <AdminFormShell title="New industry" backHref="/admin/industries">
      <IndustryForm action={createIndustry} />
    </AdminFormShell>
  );
}
