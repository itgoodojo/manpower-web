"use client";

import { useActionState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FormActions,
  FormError,
  FormGrid,
  FormSection,
  NativeSelect,
} from "@/components/admin/form-controls";
import { MediaUrlField } from "@/components/admin/media-picker";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { slugify } from "@/lib/slug";
import type { ServiceFormState } from "@/actions/services";
import type { Service } from "@/lib/types";

export function ServiceForm({
  action,
  initial,
}: {
  action: (prev: ServiceFormState, formData: FormData) => Promise<ServiceFormState>;
  initial?: Service;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  const slugTouchedRef = useRef(Boolean(initial));
  useUnsavedChanges(formRef, { result: state, disabled: pending });

  const suggestSlug = (value: string) => {
    if (slugTouchedRef.current) return;
    const slug = document.getElementById("slug") as HTMLInputElement | null;
    if (slug) slug.value = slugify(value);
  };

  return (
    <form ref={formRef} action={formAction} className="space-y-6">
      <FormSection
        title="Basics"
        description="How the service is described on listings and its detail page."
      >
        <FormGrid>
          <Field label="Title" htmlFor="title">
            <Input
              id="title"
              name="title"
              className="h-9 rounded-lg"
              defaultValue={initial?.title}
              onChange={(event) => suggestSlug(event.target.value)}
              required
            />
          </Field>
          <Field
            label="Slug"
            htmlFor="slug"
            hint="Lowercase letters, numbers, dashes — auto-filled from the title."
          >
            <Input
              id="slug"
              name="slug"
              className="h-9 rounded-lg font-mono text-sm"
              defaultValue={initial?.slug}
              onChange={() => {
                slugTouchedRef.current = true;
              }}
              required
            />
          </Field>
        </FormGrid>
        <Field
          label="Short description"
          htmlFor="shortDescription"
          hint="One-line summary used on cards and meta descriptions."
        >
          <Textarea
            id="shortDescription"
            name="shortDescription"
            className="min-h-16 rounded-lg"
            defaultValue={initial?.shortDescription ?? ""}
          />
        </Field>
        <Field
          label="Description"
          htmlFor="description"
          hint="Full description on the service detail page."
        >
          <Textarea
            id="description"
            name="description"
            rows={8}
            className="min-h-40 rounded-lg"
            defaultValue={initial?.description ?? ""}
          />
        </Field>
      </FormSection>

      <FormSection
        title="Media"
        description="Visuals shown on service cards and detail pages."
      >
        <FormGrid>
          <Field
            label="Icon key"
            htmlFor="icon"
            hint="Icon identifier used by the website, e.g. shield, calculator."
          >
            <Input
              id="icon"
              name="icon"
              className="h-9 rounded-lg"
              defaultValue={initial?.icon ?? ""}
            />
          </Field>
          <Field
            label="Image"
            htmlFor="image"
            hint="Choose from the media library or paste an image URL."
          >
            <MediaUrlField id="image" name="image" defaultValue={initial?.image} />
          </Field>
        </FormGrid>
      </FormSection>

      <FormSection title="Display">
        <FormGrid>
          <Field label="Sort order" htmlFor="sortOrder" hint="Lower numbers appear first.">
            <Input
              id="sortOrder"
              name="sortOrder"
              type="number"
              className="h-9 rounded-lg"
              defaultValue={initial?.sortOrder ?? 0}
            />
          </Field>
          <Field label="Status" htmlFor="status">
            <NativeSelect
              id="status"
              name="status"
              defaultValue={initial?.status ?? "ACTIVE"}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </NativeSelect>
          </Field>
        </FormGrid>
      </FormSection>

      {state.error && <FormError message={state.error} />}

      <FormActions cancelHref="/admin/services" pending={pending} />
    </form>
  );
}
