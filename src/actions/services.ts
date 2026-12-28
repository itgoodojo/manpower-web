"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { apiFetch, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optInt, optStr, str } from "@/lib/form";
import type { Service } from "@/lib/types";

const serviceSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Slug: lowercase letters, numbers, dashes only"),
  shortDescription: z.string().nullable(),
  description: z.string().nullable(),
  icon: z.string().nullable(),
  image: z.string().nullable(),
  sortOrder: z.number().int(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export type ServiceFormState = { error?: string };

function serviceInput(formData: FormData) {
  return {
    title: str(formData, "title"),
    slug: str(formData, "slug"),
    shortDescription: optStr(formData, "shortDescription"),
    description: optStr(formData, "description"),
    icon: optStr(formData, "icon"),
    image: optStr(formData, "image"),
    sortOrder: optInt(formData, "sortOrder") ?? 0,
    status: str(formData, "status") || "ACTIVE",
  };
}

export async function createService(
  _prev: ServiceFormState,
  formData: FormData,
): Promise<ServiceFormState> {
  const parsed = serviceSchema.safeParse(serviceInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Service>("/admin/services", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/services");
  revalidateTag("services", { expire: 0 });
  redirect("/admin/services?saved=1");
}

export async function updateService(
  id: string,
  _prev: ServiceFormState,
  formData: FormData,
): Promise<ServiceFormState> {
  const parsed = serviceSchema.safeParse(serviceInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Service>(`/admin/services/${id}`, {
      method: "PUT",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/services");
  revalidateTag("services", { expire: 0 });
  redirect("/admin/services?saved=1");
}

export async function deleteService(id: string) {
  try {
    await apiFetch(`/admin/services/${id}`, { method: "DELETE" });
    revalidatePath("/admin/services");
    revalidateTag("services", { expire: 0 });
  } catch (e) {
    if (e instanceof ApiRequestError) return;
    throw e;
  }
}
