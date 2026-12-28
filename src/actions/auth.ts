"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { API_URL } from "@/lib/env";
import { apiFetch } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import { setToken, clearToken } from "@/lib/auth";
import {
  PASSWORD_POLICY_MESSAGE,
  isStrongPassword,
} from "@/lib/password";
import type { ApiResponse, AuthUser } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type LoginState = { error?: string };

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid email and password." };
  }

  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed.data),
  });

  const body = (await res.json().catch(() => null)) as
    | (ApiResponse<{ token: string; user: AuthUser }> & { error?: { code: string } })
    | null;

  if (!res.ok || !body || body.success !== true) {
    const code = body && "error" in body ? body.error?.code : undefined;
    return {
      error:
        code === "INVALID_CREDENTIALS"
          ? "Invalid email or password."
          : code === "ACCOUNT_DISABLED"
            ? "This account is disabled."
            : code === "TOO_MANY_REQUESTS"
              ? "Too many attempts. Please try again later."
              : "Login failed. Please try again.",
    };
  }

  await setToken(body.data.token);
  if (body.data.user.mustChangePassword) {
    redirect("/admin/account?force=1");
  }
  redirect("/admin");
}

export async function logout() {
  await clearToken();
  redirect("/admin/login");
}

export type ProfileState = { ok?: boolean; error?: string };

const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120, "Name is too long"),
});

export async function updateProfile(
  _prev: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const parsed = profileSchema.safeParse({
    name: formData.get("name") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    await apiFetch<AuthUser>("/auth/me", {
      method: "PATCH",
      body: JSON.stringify(parsed.data),
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/admin/account");
  return { ok: true };
}

export type PasswordState = { ok?: boolean; error?: string };

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128, "New password is too long")
      .refine(isStrongPassword, { message: PASSWORD_POLICY_MESSAGE }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  });

export async function changePassword(
  _prev: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  const parsed = passwordSchema.safeParse({
    currentPassword: formData.get("currentPassword") ?? "",
    newPassword: formData.get("newPassword") ?? "",
    confirmPassword: formData.get("confirmPassword") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const data = await apiFetch<{ token: string; user: AuthUser }>(
      "/auth/change-password",
      {
        method: "POST",
        body: JSON.stringify({
          currentPassword: parsed.data.currentPassword,
          newPassword: parsed.data.newPassword,
        }),
      },
    );
    await setToken(data.token);
  } catch (e) {
    return { error: actionMessage(e) };
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/admin/account");
  return { ok: true };
}
