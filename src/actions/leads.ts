"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { ApiRequestError, postPublic } from "@/lib/api";
import { LEAD_TYPE_CODE } from "@/lib/manpower-services";

const whatsapp = z
  .string()
  .trim()
  .min(8)
  .max(32)
  .regex(/^[+0-9][0-9\s-]{7,31}$/);

const leadSchema = z.object({
  name: z.string().trim().min(2).max(150),
  company: z.string().trim().max(200),
  email: z.string().trim().email().max(255),
  whatsapp,
  interest: z.enum(["PROJECT_SEASONAL", "RPO", "EOR", "BPO", "GENERAL"]),
  message: z.string().trim().min(10).max(5000),
  sourceUrl: z.string().trim().url().max(500).optional(),
  website: z.string().max(500),
});

export type LeadFormState = {
  ok?: boolean;
  code?: "validation" | "rate" | "generic" | "unavailable";
};

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function submitLead(
  _prev: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  const parsed = leadSchema.safeParse({
    name: field(formData, "name"),
    company: field(formData, "company"),
    email: field(formData, "email"),
    whatsapp: field(formData, "whatsapp"),
    interest: field(formData, "interest") || "GENERAL",
    message: field(formData, "message"),
    sourceUrl: field(formData, "sourceUrl") || undefined,
    website: field(formData, "website"),
  });

  if (!parsed.success) return { ok: false, code: "validation" };

  let forwardedFor: string | undefined;
  try {
    const h = await headers();
    forwardedFor = h.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;
  } catch {
    forwardedFor = undefined;
  }

  try {
    await postPublic(
      "/leads",
      {
        leadTypeCode: LEAD_TYPE_CODE,
        name: parsed.data.name,
        email: parsed.data.email,
        whatsapp: parsed.data.whatsapp,
        message: parsed.data.message,
        sourceUrl: parsed.data.sourceUrl,
        details: {
          company: parsed.data.company || null,
          interest: parsed.data.interest,
        },
        website: parsed.data.website || undefined,
      },
      forwardedFor ? { headers: { "X-Forwarded-For": forwardedFor } } : {},
    );
  } catch (err) {
    if (err instanceof ApiRequestError) {
      if (err.code === "RATE_LIMITED" || err.status === 429) {
        return { ok: false, code: "rate" };
      }
      if (err.status === 404 || err.code === "LEAD_TYPE_NOT_FOUND") {
        return { ok: false, code: "unavailable" };
      }
      if (err.status === 400) return { ok: false, code: "validation" };
    }
    console.error("Lead submit failed:", err);
    return { ok: false, code: "generic" };
  }

  return { ok: true };
}
