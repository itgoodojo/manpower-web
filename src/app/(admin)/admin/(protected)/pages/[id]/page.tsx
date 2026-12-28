import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, ApiRequestError } from "@/lib/api";
import type { LandingPage } from "@/lib/types";
import { updatePage } from "@/actions/pages";
import { PageForm } from "@/components/admin/page-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Edit page",
};

export default async function EditPagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let page: LandingPage;
  try {
    page = await apiFetch<LandingPage>(`/admin/pages/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && e.status === 404) notFound();
    throw e;
  }

  return (
    <AdminFormShell title="Edit page" backHref="/admin/pages">
      <PageForm action={updatePage.bind(null, id)} initial={page} />
    </AdminFormShell>
  );
}
