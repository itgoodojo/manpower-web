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
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import type { FaqFormState } from "@/actions/faqs";
import type { Faq } from "@/lib/types";

export function FaqForm({
  action,
  initial,
}: {
  action: (prev: FaqFormState, formData: FormData) => Promise<FaqFormState>;
  initial?: Faq;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  useUnsavedChanges(formRef, { result: state, disabled: pending });

  return (
    <form ref={formRef} action={formAction} className="space-y-6">
      <FormSection
        title="Question & answer"
        description="Shown on the FAQ page and homepage FAQ section."
      >
        <Field label="Question" htmlFor="question">
          <Input
            id="question"
            name="question"
            className="h-9 rounded-lg"
            defaultValue={initial?.question}
            required
          />
        </Field>
        <Field
          label="Answer"
          htmlFor="answer"
          hint="Keep it concise and practical — plain text only."
        >
          <Textarea
            id="answer"
            name="answer"
            rows={5}
            className="min-h-32 rounded-lg"
            defaultValue={initial?.answer}
            required
          />
        </Field>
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

      <FormActions cancelHref="/admin/faqs" pending={pending} />
    </form>
  );
}
