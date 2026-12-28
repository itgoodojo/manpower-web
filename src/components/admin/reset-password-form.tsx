"use client";

import { useActionState, useRef, useState } from "react";
import { resetPasswordAction, type ResetPasswordState } from "@/actions/reset-password";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { FormError } from "@/components/admin/form-controls";
import { PasswordField } from "@/components/admin/password-field";
import { PasswordRequirements } from "@/components/admin/password-requirements";
import { isStrongPassword } from "@/lib/password";
import { Button } from "@/components/ui/button";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<ResetPasswordState, FormData>(
    resetPasswordAction,
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);
  useUnsavedChanges(formRef, { result: state, disabled: pending });

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const strong = isStrongPassword(newPassword);
  const mismatch = confirmPassword.length > 0 && confirmPassword !== newPassword;
  const canSubmit =
    strong && confirmPassword.length > 0 && confirmPassword === newPassword;

  return (
    <form ref={formRef} action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="token" value={token} />

      <PasswordField
        id="reset-new-password"
        name="newPassword"
        label="New password"
        autoComplete="new-password"
        value={newPassword}
        onChange={setNewPassword}
        hint="Use at least 8 characters with lowercase, uppercase, number and a special character."
      />
      <div className="space-y-1.5">
        <PasswordField
          id="reset-confirm-password"
          name="confirmPassword"
          label="Confirm new password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
        />
        {mismatch ? (
          <p role="alert" className="text-xs text-destructive">
            Passwords do not match.
          </p>
        ) : null}
      </div>

      <PasswordRequirements value={newPassword} />

      {state.error && <FormError message={state.error} />}

      <Button
        type="submit"
        variant="flame"
        disabled={pending || !canSubmit}
        className="h-11 w-full rounded-full text-sm font-semibold"
      >
        {pending ? "Saving…" : "Set new password"}
      </Button>
    </form>
  );
}
