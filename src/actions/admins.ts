"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { apiFetch, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { SITE_URL } from "@/lib/env";
import { PASSWORD_POLICY_MESSAGE, isStrongPassword } from "@/lib/password";
import type { ActionResult, AdminUser } from "@/lib/types";

const roleSchema = z.enum(["SUPER_ADMIN", "PRODUCT_ADMIN"]);
const statusSchema = z.enum(["ACTIVE", "DISABLED"]);

const createSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120, "Name is too long"),
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long")
    .refine(isStrongPassword, { message: PASSWORD_POLICY_MESSAGE }),
  role: roleSchema,
  productId: z.string().uuid().nullable(),
  status: statusSchema,
});

const updateSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120, "Name is too long"),
  role: roleSchema,
  productId: z.string().uuid().nullable(),
  status: statusSchema,
});

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export type AdminFormState = { error?: string };

function readAccess(formData: FormData, role: "SUPER_ADMIN" | "PRODUCT_ADMIN") {
  const productId = role === "PRODUCT_ADMIN" ? text(formData, "productId") || null : null;
  return { productId };
}

export async function createAdmin(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const role = text(formData, "role") as "SUPER_ADMIN" | "PRODUCT_ADMIN";
  const { productId } = readAccess(formData, role);
  if (role === "PRODUCT_ADMIN" && !productId) {
    return { error: "Choose a product for this PRODUCT_ADMIN." };
  }

  const parsed = createSchema.safeParse({
    name: text(formData, "name"),
    email: text(formData, "email"),
    // Read raw (never trimmed): spaces are valid characters in a password.
    password: String(formData.get("password") ?? ""),
    role,
    productId,
    status: text(formData, "status") || "ACTIVE",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    await apiFetch<AdminUser>("/admin/users", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    if (e instanceof ApiRequestError) return { error: actionMessage(e) };
    throw e;
  }

  revalidatePath("/admin/admins");
  redirect("/admin/admins?saved=created");
}

export async function updateAdmin(
  id: string,
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const role = text(formData, "role") as "SUPER_ADMIN" | "PRODUCT_ADMIN";
  const { productId } = readAccess(formData, role);
  if (role === "PRODUCT_ADMIN" && !productId) {
    return { error: "Choose a product for this PRODUCT_ADMIN." };
  }

  const parsed = updateSchema.safeParse({
    name: text(formData, "name"),
    role,
    productId,
    status: text(formData, "status") || "ACTIVE",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    await apiFetch<AdminUser>(`/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    if (e instanceof ApiRequestError) return { error: actionMessage(e) };
    throw e;
  }

  revalidatePath("/admin/admins");
  revalidatePath(`/admin/admins/${id}`);
  redirect("/admin/admins?saved=updated");
}

export type AdminStatusState = { error?: string };

export async function changeAdminStatus(
  id: string,
  nextStatus: "ACTIVE" | "DISABLED",
  _prev: AdminStatusState,
  _formData: FormData,
): Promise<AdminStatusState> {
  void _prev;
  void _formData;
  const parsed = statusSchema.safeParse(nextStatus);
  if (!parsed.success) {
    return { error: "Invalid status." };
  }

  try {
    await apiFetch<AdminUser>(`/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: parsed.data }),
    });
  } catch (e) {
    if (e instanceof ApiRequestError) return { error: actionMessage(e) };
    throw e;
  }

  revalidatePath("/admin/admins");
  revalidatePath(`/admin/admins/${id}`);
  redirect("/admin/admins?saved=status");
}

export async function generateResetLink(
  id: string,
): Promise<ActionResult<{ url: string; expiresAt: string }>> {
  try {
    const data = await apiFetch<{ token: string; expiresAt: string }>(
      `/admin/users/${id}/reset-link`,
      { method: "POST" },
    );
    return {
      ok: true,
      data: {
        url: `${SITE_URL}/admin/reset-password?token=${encodeURIComponent(data.token)}`,
        expiresAt: data.expiresAt,
      },
    };
  } catch (e) {
    if (e instanceof ApiRequestError) {
      return { ok: false, code: e.code, message: actionMessage(e) };
    }
    return { ok: false, code: "UNKNOWN", message: actionMessage(e) };
  }
}
