"use client";

import { useActionState, useRef, useState } from "react";
import { Eye, EyeOff, RefreshCw } from "lucide-react";
import type { AdminFormState } from "@/actions/admins";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import {
  Field,
  FormActions,
  FormError,
  FormGrid,
  FormSection,
  NativeSelect,
} from "@/components/admin/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordRequirements } from "@/components/admin/password-requirements";
import { isStrongPassword } from "@/lib/password";
import type { AdminUser, ProductRecord } from "@/lib/types";

function randomFrom(chars: string, byte: number): string {
  return chars[byte % chars.length] ?? chars[0];
}

/** 16-char random password guaranteed to satisfy every policy rule. */
function generatePassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const special = "!@#$%^&*";
  const all = `${upper}${lower}${digits}${special}`;
  const bytes = new Uint32Array(16);
  crypto.getRandomValues(bytes);
  const chars = [
    randomFrom(upper, bytes[0]),
    randomFrom(lower, bytes[1]),
    randomFrom(digits, bytes[2]),
    randomFrom(special, bytes[3]),
    ...Array.from(bytes.slice(4), (byte) => randomFrom(all, byte)),
  ];
  // Fisher–Yates shuffle with fresh crypto bytes so the required characters
  // are not always in the first four positions.
  const order = new Uint32Array(chars.length);
  crypto.getRandomValues(order);
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = order[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

export function AdminForm({
  mode,
  action,
  initial,
  products,
  isSelf = false,
}: {
  mode: "create" | "edit";
  action: (prev: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  initial?: AdminUser;
  products: ProductRecord[];
  isSelf?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  useUnsavedChanges(formRef, { result: state, disabled: pending });

  const [role, setRole] = useState<"SUPER_ADMIN" | "PRODUCT_ADMIN">(
    initial?.role ?? "PRODUCT_ADMIN",
  );
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");

  const fillGeneratedPassword = () => {
    setPassword(generatePassword());
    setShowPassword(true);
  };

  return (
    <form ref={formRef} action={formAction} className="space-y-6">
      <FormSection
        title="Identity"
        description="How this user is listed and where their sign-in details go."
      >
        <FormGrid>
          <Field label="Full name" htmlFor="admin-name">
            <Input
              id="admin-name"
              name="name"
              defaultValue={initial?.name}
              autoComplete="name"
              required
              className="h-10 rounded-lg"
            />
          </Field>
          <Field
            label="Email"
            htmlFor="admin-email"
            hint={mode === "edit" ? "Email is the sign-in identifier and cannot be changed." : undefined}
          >
            <Input
              id="admin-email"
              name="email"
              type="email"
              defaultValue={initial?.email}
              autoComplete="off"
              readOnly={mode === "edit"}
              required
              className="h-10 rounded-lg read-only:bg-muted/50 read-only:text-muted-foreground"
            />
          </Field>
        </FormGrid>
      </FormSection>

      <FormSection
        title="Access"
        description="Role, assigned product and account status."
      >
        <FormGrid>
          <Field
            label="Role"
            htmlFor="admin-role"
            hint="SUPER_ADMIN manages every product and all user accounts."
          >
            <NativeSelect
              id="admin-role"
              name="role"
              value={role}
              disabled={isSelf}
              onChange={(event) =>
                setRole(event.target.value as "SUPER_ADMIN" | "PRODUCT_ADMIN")
              }
              className="h-10"
            >
              <option value="PRODUCT_ADMIN">PRODUCT_ADMIN — one product</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN — all products</option>
            </NativeSelect>
          </Field>
          <Field
            label="Product"
            htmlFor="admin-product"
            hint={
              role === "SUPER_ADMIN"
                ? "SUPER_ADMIN is not tied to a product."
                : "The user can only manage content for this product."
            }
          >
            <NativeSelect
              id="admin-product"
              name="productId"
              defaultValue={initial?.productId ?? ""}
              required={role === "PRODUCT_ADMIN"}
              disabled={role === "SUPER_ADMIN" || isSelf}
              className="h-10"
            >
              <option value="">Select a product…</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.code} — {product.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </FormGrid>
        <Field
          label="Account status"
          htmlFor="admin-status"
          hint={
            isSelf
              ? "You cannot change your own role, product or status."
              : "Disabled users are signed out immediately and cannot sign in."
          }
        >
          <NativeSelect
            id="admin-status"
            name="status"
            defaultValue={initial?.status ?? "ACTIVE"}
            disabled={isSelf}
            className="h-10 sm:max-w-xs"
          >
            <option value="ACTIVE">Active</option>
            <option value="DISABLED">Disabled</option>
          </NativeSelect>
        </Field>
      </FormSection>

      {mode === "create" ? (
        <FormSection
          title="Initial password"
          description="Share this password securely. The user must change it at first sign-in."
        >
          <Field
            label="Password"
            htmlFor="admin-password"
            hint="At least 8 characters with lowercase, uppercase, number and a special character. Use Generate for a random strong password."
          >
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  className="h-10 rounded-lg pr-11 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  title={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden className="size-4" />
                  ) : (
                    <Eye aria-hidden className="size-4" />
                  )}
                </button>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={fillGeneratedPassword}
                className="h-10 rounded-full px-4"
              >
                <RefreshCw aria-hidden className="size-4" />
                Generate
              </Button>
            </div>
          </Field>
          <PasswordRequirements value={password} />
        </FormSection>
      ) : null}

      {state.error && <FormError message={state.error} />}

      <FormActions
        cancelHref="/admin/admins"
        pending={pending}
        submitLabel={mode === "create" ? "Create user" : "Save changes"}
        disabled={mode === "create" && !isStrongPassword(password)}
      />
    </form>
  );
}
