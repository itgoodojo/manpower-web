"use client";

import { useSearchParams } from "next/navigation";
import { Check } from "lucide-react";

/** Shows a confirmation banner when arriving from the reset-password flow. */
export function LoginResetNotice() {
  const params = useSearchParams();
  if (params.get("reset") !== "1") return null;

  return (
    <p
      role="status"
      className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-600/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-400/25 dark:text-emerald-300"
    >
      <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
      Password updated. Sign in with your new password.
    </p>
  );
}
