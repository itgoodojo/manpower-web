"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { apiFetch, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optInt, optStr, str } from "@/lib/form";
import type { Industry } from "@/lib/types";

const industrySchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Slug: lowercase letters, numbers, dashes only"),
  description: z.string().nullable(),
  image: z.string().nullable(),
  sortOrder: z.number().int(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export type IndustryFormState = { error?: string };

function industryInput(formData: FormData) {
  return {
    name: str(formData, "name"),
    slug: str(formData, "slug"),
    description: optStr(formData, "description"),
    image: optStr(formData, "image"),
    sortOrder: optInt(formData, "sortOrder") ?? 0,
    status: str(formData, "status") || "ACTIVE",
  };
}

export async function createIndustry(
  _prev: IndustryFormState,
  formData: FormData,
): Promise<IndustryFormState> {
  const parsed = industrySchema.safeParse(industryInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Industry>("/admin/industries", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/industries");
  revalidateTag("industries", { expire: 0 });
  redirect("/admin/industries?saved=1");
}

export async function updateIndustry(
  id: string,
  _prev: IndustryFormState,
  formData: FormData,
): Promise<IndustryFormState> {
  const parsed = industrySchema.safeParse(industryInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Industry>(`/admin/industries/${id}`, {
      method: "PUT",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/industries");
  revalidateTag("industries", { expire: 0 });
  redirect("/admin/industries?saved=1");
}

export async function deleteIndustry(id: string) {
  try {
    await apiFetch(`/admin/industries/${id}`, { method: "DELETE" });
    revalidatePath("/admin/industries");
    revalidateTag("industries", { expire: 0 });
  } catch (e) {
    if (e instanceof ApiRequestError) return;
    throw e;
  }
}
