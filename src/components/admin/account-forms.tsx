"use client";

import { useActionState, useRef, useState } from "react";
import { Check } from "lucide-react";
import {
  changePassword,
  updateProfile,
  type PasswordState,
  type ProfileState,
} from "@/actions/auth";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { FormError } from "@/components/admin/form-controls";
import { PasswordField } from "@/components/admin/password-field";
import { PasswordRequirements } from "@/components/admin/password-requirements";
import { isStrongPassword } from "@/lib/password";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthUser } from "@/lib/types";

function SuccessNote({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="status"
      className="flex items-center gap-2 rounded-lg border border-emerald-600/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-400/25 dark:text-emerald-300"
    >
      <Check aria-hidden className="size-4 shrink-0" />
      {children}
    </p>
  );
}

export function ProfileForm({ user }: { user: AuthUser }) {
  const [state, formAction, pending] = useActionState<ProfileState, FormData>(
    updateProfile,
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);
  useUnsavedChanges(formRef, { result: state, disabled: pending });

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="account-name">Display name</Label>
        <Input
          id="account-name"
          name="name"
          defaultValue={user.name}
          autoComplete="name"
          required
          className="h-10 rounded-lg"
        />
        <p className="text-xs leading-5 text-muted-foreground">
          Shown in the sidebar, top bar and activity log.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="account-email">Email</Label>
        <Input
          id="account-email"
          defaultValue={user.email}
          readOnly
          className="h-10 rounded-lg bg-muted/50 text-muted-foreground"
        />
        <p className="text-xs leading-5 text-muted-foreground">
          Email is your sign-in identifier. Contact a SUPER_ADMIN if it needs to
          change.
        </p>
      </div>

      {state.error && <FormError message={state.error} />}
      {state.ok && <SuccessNote>Profile updated.</SuccessNote>}

      <Button
        type="submit"
        disabled={pending}
        className="h-10 rounded-full px-6 text-sm font-semibold"
      >
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction, pending] = useActionState<PasswordState, FormData>(
    changePassword,
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);
  useUnsavedChanges(formRef, { result: state, disabled: pending });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const strong = isStrongPassword(newPassword);
  const mismatch = confirmPassword.length > 0 && confirmPassword !== newPassword;
  const sameAsCurrent =
    currentPassword.length > 0 &&
    newPassword.length > 0 &&
    newPassword === currentPassword;
  const canSubmit =
    currentPassword.length > 0 &&
    strong &&
    confirmPassword.length > 0 &&
    confirmPassword === newPassword &&
    !sameAsCurrent;

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <PasswordField
        id="current-password"
        name="currentPassword"
        label="Current password"
        autoComplete="current-password"
        value={currentPassword}
        onChange={setCurrentPassword}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <PasswordField
          id="new-password"
          name="newPassword"
          label="New password"
          autoComplete="new-password"
          value={newPassword}
          onChange={setNewPassword}
          hint="Use at least 8 characters with lowercase, uppercase, number and a special character."
        />
        <div className="space-y-1.5">
          <PasswordField
            id="confirm-password"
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
          {sameAsCurrent ? (
            <p role="alert" className="text-xs text-destructive">
              New password must be different from the current password.
            </p>
          ) : null}
        </div>
      </div>

      <PasswordRequirements value={newPassword} />

      <p className="text-xs leading-5 text-muted-foreground">
        Changing your password signs out every other session. You stay signed in
        on this device.
      </p>

      {state.error && <FormError message={state.error} />}
      {state.ok && (
        <SuccessNote>
          Password updated. Other sessions have been signed out.
        </SuccessNote>
      )}

      <Button
        type="submit"
        disabled={pending || !canSubmit}
        className="h-10 rounded-full px-6 text-sm font-semibold"
      >
        {pending ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
