"use client";

import { useActionState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckboxField,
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
import type { PageFormState } from "@/actions/pages";
import type { LandingPage } from "@/lib/types";

export function PageForm({
  action,
  initial,
}: {
  action: (prev: PageFormState, formData: FormData) => Promise<PageFormState>;
  initial?: LandingPage;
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
        title="Page"
        description="The landing page entry. The page body itself lives in code."
      >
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
        <FormGrid>
          <Field
            label="Slug"
            htmlFor="slug"
            hint="Must match src/landing-pages/<slug>.tsx — auto-filled from the title."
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
          <Field label="Status" htmlFor="status">
            <NativeSelect
              id="status"
              name="status"
              defaultValue={initial?.status ?? "DRAFT"}
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </NativeSelect>
          </Field>
        </FormGrid>
      </FormSection>

      <FormSection
        title="SEO"
        description="Title, description, and canonical URL used by search engines."
      >
        <Field label="SEO title" htmlFor="seoTitle">
          <Input
            id="seoTitle"
            name="seoTitle"
            className="h-9 rounded-lg"
            defaultValue={initial?.seoTitle ?? ""}
          />
        </Field>
        <Field
          label="SEO description"
          htmlFor="seoDescription"
          hint="Aim for 150–160 characters."
        >
          <Textarea
            id="seoDescription"
            name="seoDescription"
            className="min-h-20 rounded-lg"
            defaultValue={initial?.seoDescription ?? ""}
          />
        </Field>
        <Field label="Canonical URL" htmlFor="canonicalUrl">
          <Input
            id="canonicalUrl"
            name="canonicalUrl"
            className="h-9 rounded-lg"
            defaultValue={initial?.canonicalUrl ?? ""}
          />
        </Field>
      </FormSection>

      <FormSection
        title="Social (Open Graph)"
        description="How the page appears when shared on social media."
      >
        <FormGrid>
          <Field label="OG title" htmlFor="ogTitle">
            <Input
              id="ogTitle"
              name="ogTitle"
              className="h-9 rounded-lg"
              defaultValue={initial?.ogTitle ?? ""}
            />
          </Field>
          <Field
            label="OG image"
            htmlFor="ogImage"
            hint="Choose from the media library or paste an image URL."
          >
            <MediaUrlField id="ogImage" name="ogImage" defaultValue={initial?.ogImage} />
          </Field>
        </FormGrid>
        <Field label="OG description" htmlFor="ogDescription">
          <Input
            id="ogDescription"
            name="ogDescription"
            className="h-9 rounded-lg"
            defaultValue={initial?.ogDescription ?? ""}
          />
        </Field>
        <CheckboxField
          label="Allow indexing (robots)"
          name="robotsIndex"
          defaultChecked={initial?.robotsIndex ?? true}
        />
      </FormSection>

      {state.error && <FormError message={state.error} />}

      <FormActions cancelHref="/admin/pages" pending={pending} />
    </form>
  );
}
