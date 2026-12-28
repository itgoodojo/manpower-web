import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, ApiRequestError } from "@/lib/api";
import type { Article } from "@/lib/types";
import { updateArticle } from "@/actions/articles";
import { ArticleForm } from "@/components/admin/article-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "Edit article",
};

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let article: Article;
  try {
    article = await apiFetch<Article>(`/admin/articles/${id}`);
  } catch (e) {
    if (e instanceof ApiRequestError && e.status === 404) notFound();
    throw e;
  }

  return (
    <AdminFormShell title="Edit article" backHref="/admin/articles">
      <ArticleForm action={updateArticle.bind(null, id)} initial={article} />
    </AdminFormShell>
  );
}
