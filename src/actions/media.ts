"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { API_URL, PRODUCT_CODE } from "@/lib/env";
import { getToken } from "@/lib/auth";
import { apiFetchList, apiFetch, ApiRequestError } from "@/lib/api";
import { actionMessage } from "@/lib/errors";
import type { ActionResult, ListMeta, Media } from "@/lib/types";

export type MediaFormState = { error?: string; ok?: boolean };

export async function uploadMedia(
  _prev: MediaFormState,
  formData: FormData,
): Promise<MediaFormState> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please choose a file." };
  }

  const token = await getToken();
  // multipart — do NOT set Content-Type; let fetch set the boundary
  const res = await fetch(`${API_URL}/api/admin/media`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token ?? ""}`,
      "X-Product": PRODUCT_CODE,
    },
    body: formData,
  });

  if (res.status === 401) redirect("/admin/login");
  if (!res.ok) {
    let message = "Upload failed.";
    try {
      const body = (await res.json()) as {
        error?: { code: string; message: string };
      };
      if (body?.error?.code === "FILE_TOO_LARGE") {
        message = "File is too large (max 10 MB).";
      } else if (body?.error?.message) {
        message = body.error.message;
      }
    } catch {
      // ignore parse failure
    }
    return { error: message };
  }

  revalidatePath("/admin/media");
  return { ok: true };
}

export async function deleteMedia(id: string) {
  try {
    await apiFetch(`/admin/media/${id}`, { method: "DELETE" });
    revalidatePath("/admin/media");
  } catch (e) {
    if (e instanceof ApiRequestError) return;
    throw e;
  }
}

export async function listMediaAction(
  params: { page?: number; search?: string } = {},
): Promise<ActionResult<{ items: Media[]; meta?: ListMeta }>> {
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    limit: "12",
  });
  if (params.search) query.set("search", params.search);
  try {
    const data = await apiFetchList<Media>(`/admin/media?${query.toString()}`);
    return { ok: true, data };
  } catch (e) {
    if (e instanceof ApiRequestError) {
      return { ok: false, code: e.code, message: actionMessage(e) };
    }
    return { ok: false, code: "UNKNOWN", message: "Could not load media." };
  }
}

/** Upload used by the media picker: returns the created Media record. */
export async function uploadMediaDirect(formData: FormData): Promise<ActionResult<Media>> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, code: "FILE_REQUIRED", message: "Please choose a file." };
  }

  const token = await getToken();
  const res = await fetch(`${API_URL}/api/admin/media`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token ?? ""}`,
      "X-Product": PRODUCT_CODE,
    },
    body: formData,
  });

  if (res.status === 401) redirect("/admin/login");
  if (!res.ok) {
    try {
      const body = (await res.json()) as {
        error?: { code: string; message: string };
      };
      if (body?.error?.code === "FILE_TOO_LARGE") {
        return { ok: false, code: "FILE_TOO_LARGE", message: "File is too large (max 10 MB)." };
      }
      return {
        ok: false,
        code: body?.error?.code ?? "UPLOAD_FAILED",
        message: body?.error?.message ?? "Upload failed.",
      };
    } catch {
      return { ok: false, code: "UPLOAD_FAILED", message: "Upload failed." };
    }
  }

  const body = (await res.json()) as { data: Media };
  revalidatePath("/admin/media");
  return { ok: true, data: body.data };
}
