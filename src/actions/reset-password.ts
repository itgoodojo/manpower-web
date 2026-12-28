"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { API_URL } from "@/lib/env";
import { PASSWORD_POLICY_MESSAGE, isStrongPassword } from "@/lib/password";

export type ResetPasswordState = { error?: string };

const resetSchema = z
  .object({
    token: z.string().min(20, "Reset token is missing or invalid"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password is too long")
      .refine(isStrongPassword, { message: PASSWORD_POLICY_MESSAGE }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export async function resetPasswordAction(
  _prev: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const parsed = resetSchema.safeParse({
    token: String(formData.get("token") ?? ""),
    newPassword: String(formData.get("newPassword") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const res = await fetch(`${API_URL}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      token: parsed.data.token,
      newPassword: parsed.data.newPassword,
    }),
  });

  const body = (await res.json().catch(() => null)) as
    | { success?: boolean; error?: { code?: string } }
    | null;

  if (!res.ok || !body?.success) {
    const code = body?.error?.code;
    return {
      error:
        code === "INVALID_RESET_TOKEN"
          ? "This reset link is invalid or has expired. Ask a SUPER_ADMIN for a new link."
          : code === "TOO_MANY_REQUESTS"
            ? "Too many attempts. Please try again later."
            : "Could not reset the password. Please try again.",
    };
  }

  redirect("/admin/login?reset=1");
}
