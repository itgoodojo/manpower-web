"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { apiFetch, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { optInt, str } from "@/lib/form";
import type { Faq } from "@/lib/types";

const faqSchema = z.object({
  question: z.string().min(1, "Question is required"),
  answer: z.string().min(1, "Answer is required"),
  sortOrder: z.number().int(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export type FaqFormState = { error?: string };

function faqInput(formData: FormData) {
  return {
    question: str(formData, "question"),
    answer: str(formData, "answer"),
    sortOrder: optInt(formData, "sortOrder") ?? 0,
    status: str(formData, "status") || "ACTIVE",
  };
}

export async function createFaq(
  _prev: FaqFormState,
  formData: FormData,
): Promise<FaqFormState> {
  const parsed = faqSchema.safeParse(faqInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Faq>("/admin/faqs", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/faqs");
  revalidateTag("faqs", { expire: 0 });
  redirect("/admin/faqs?saved=1");
}

export async function updateFaq(
  id: string,
  _prev: FaqFormState,
  formData: FormData,
): Promise<FaqFormState> {
  const parsed = faqSchema.safeParse(faqInput(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  try {
    await apiFetch<Faq>(`/admin/faqs/${id}`, {
      method: "PUT",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/faqs");
  revalidateTag("faqs", { expire: 0 });
  redirect("/admin/faqs?saved=1");
}

export async function deleteFaq(id: string) {
  try {
    await apiFetch(`/admin/faqs/${id}`, { method: "DELETE" });
    revalidatePath("/admin/faqs");
    revalidateTag("faqs", { expire: 0 });
  } catch (e) {
    if (e instanceof ApiRequestError) return;
    throw e;
  }
}
