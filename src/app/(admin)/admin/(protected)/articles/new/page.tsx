import type { Metadata } from "next";
import { createArticle } from "@/actions/articles";
import { ArticleForm } from "@/components/admin/article-form";
import { AdminFormShell } from "@/components/admin/admin-form-shell";

export const metadata: Metadata = {
  title: "New article",
};

export default function NewArticlePage() {
  return (
    <AdminFormShell title="New article" backHref="/admin/articles">
      <ArticleForm action={createArticle} />
    </AdminFormShell>
  );
}
