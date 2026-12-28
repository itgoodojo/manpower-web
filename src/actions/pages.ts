"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { apiFetch, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optBool, optStr, str } from "@/lib/form";
import type { LandingPage } from "@/lib/types";

const pageSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Slug: lowercase letters, numbers, dashes only"),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
  canonicalUrl: z.string().nullable(),
  ogTitle: z.string().nullable(),
  ogDescription: z.string().nullable(),
  ogImage: z.string().nullable(),
  robotsIndex: z.boolean(),
});

export type PageFormState = { error?: string };

function pageInput(formData: FormData) {
  return {
    title: str(formData, "title"),
    slug: str(formData, "slug"),
    status: str(formData, "status") || "DRAFT",
    seoTitle: optStr(formData, "seoTitle"),
    seoDescription: optStr(formData, "seoDescription"),
    canonicalUrl: optStr(formData, "canonicalUrl"),
    ogTitle: optStr(formData, "ogTitle"),
    ogDescription: optStr(formData, "ogDescription"),
    ogImage: optStr(formData, "ogImage"),
    robotsIndex: optBool(formData, "robotsIndex"),
  };
}

export async function createPage(
  _prev: PageFormState,
  formData: FormData,
): Promise<PageFormState> {
  const parsed = pageSchema.safeParse(pageInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<LandingPage>("/admin/pages", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/pages");
  revalidateTag("pages", { expire: 0 });
  redirect("/admin/pages?saved=1");
}

export async function updatePage(
  id: string,
  _prev: PageFormState,
  formData: FormData,
): Promise<PageFormState> {
  const parsed = pageSchema.safeParse(pageInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<LandingPage>(`/admin/pages/${id}`, {
      method: "PUT",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/pages");
  revalidateTag("pages", { expire: 0 });
  redirect("/admin/pages?saved=1");
}

export async function deletePage(id: string) {
  try {
    await apiFetch(`/admin/pages/${id}`, { method: "DELETE" });
    revalidatePath("/admin/pages");
    revalidateTag("pages", { expire: 0 });
  } catch (e) {
    if (e instanceof ApiRequestError) return;
    throw e;
  }
}
