"use client";

import { useActionState, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FormActions,
  FormError,
  FormSection,
  NativeSelect,
} from "@/components/admin/form-controls";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { MediaUrlField } from "@/components/admin/media-picker";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { contentToHtml } from "@/lib/content";
import { slugify } from "@/lib/slug";
import { cn } from "@/lib/utils";
import type { ArticleFormState } from "@/actions/articles";
import type { Article } from "@/lib/types";

type Lang = "en" | "id";

function hasBody(html: string): boolean {
  const text = html.replace(/<[^>]*>/g, "").trim();
  return text.length > 0 || /<img\b/i.test(html);
}

export function ArticleForm({
  action,
  initial,
}: {
  action: (prev: ArticleFormState, formData: FormData) => Promise<ArticleFormState>;
  initial?: Article;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  const slugTouchedRef = useRef(Boolean(initial));
  useUnsavedChanges(formRef, { result: state, disabled: pending });

  const [lang, setLang] = useState<Lang>("en");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [titleEn, setTitleEn] = useState(initial?.title ?? "");
  const [titleId, setTitleId] = useState(initial?.titleId ?? "");
  const [excerptEn, setExcerptEn] = useState(initial?.excerpt ?? "");
  const [excerptId, setExcerptId] = useState(initial?.excerptId ?? "");
  const [contentEn, setContentEn] = useState(
    contentToHtml(initial?.content ?? ""),
  );
  const [contentId, setContentId] = useState(
    contentToHtml(initial?.contentId ?? ""),
  );

  const enFilled = titleEn.trim().length > 0;
  const idFilled =
    titleId.trim().length > 0 || excerptId.trim().length > 0 || hasBody(contentId);

  return (
    <form ref={formRef} action={formAction} className="space-y-6">
      {/* Hidden canonical inputs: both languages always submit, whichever tab is open. */}
      <input type="hidden" name="title" value={titleEn} readOnly />
      <input type="hidden" name="titleId" value={titleId} readOnly />
      <input type="hidden" name="excerpt" value={excerptEn} readOnly />
      <input type="hidden" name="excerptId" value={excerptId} readOnly />
      <input type="hidden" name="content" value={contentEn} readOnly />
      <input type="hidden" name="contentId" value={contentId} readOnly />

      <FormSection
        title="Content"
        description="Write the article in English and Bahasa Indonesia. /id shows the Indonesian version; empty Indonesian fields fall back to English per field."
      >
        <div role="tablist" aria-label="Article language" className="flex flex-wrap gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={lang === "en"}
            onClick={() => setLang("en")}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              lang === "en"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-foreground/75 hover:border-primary/50 hover:text-foreground",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-1.5 rounded-full",
                enFilled
                  ? "bg-emerald-400"
                  : lang === "en"
                    ? "bg-white/40"
                    : "bg-muted-foreground/40",
              )}
            />
            English
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lang === "id"}
            onClick={() => setLang("id")}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              lang === "id"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-foreground/75 hover:border-primary/50 hover:text-foreground",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-1.5 rounded-full",
                idFilled
                  ? "bg-emerald-400"
                  : lang === "id"
                    ? "bg-white/40"
                    : "bg-muted-foreground/40",
              )}
            />
            Bahasa Indonesia
            {!idFilled ? (
              <span className="text-[10px] font-normal opacity-80">(optional)</span>
            ) : null}
          </button>
        </div>

        {lang === "en" ? (
          <div className="space-y-4">
            <Field label="Title (English)" htmlFor="title-en" hint="Required.">
              <Input
                id="title-en"
                className="h-9 rounded-lg"
                value={titleEn}
                onChange={(event) => {
                  const value = event.target.value;
                  setTitleEn(value);
                  if (!slugTouchedRef.current) setSlug(slugify(value));
                }}
                maxLength={255}
                required
              />
            </Field>
            <Field
              label="Excerpt (English)"
              htmlFor="excerpt-en"
              hint="Short plain-text summary shown on cards and search results (max 1000 characters)."
            >
              <Textarea
                id="excerpt-en"
                rows={3}
                className="min-h-20 rounded-lg"
                value={excerptEn}
                onChange={(event) => setExcerptEn(event.target.value)}
                maxLength={1000}
              />
            </Field>
            <Field
              label="Content (English)"
              hint="Use the toolbar for headings, lists, quotes, links and images. Content is sanitized when saved."
            >
              <RichTextEditor
                key="editor-en"
                name={null}
                initialHtml={contentEn}
                onChange={setContentEn}
                ariaLabel="Article content (English)"
              />
            </Field>
          </div>
        ) : (
          <div className="space-y-4">
            {!idFilled ? (
              <p className="rounded-lg border border-amber-600/25 bg-amber-500/10 px-3 py-2 text-xs leading-5 text-amber-800">
                Indonesian fields are empty — /id visitors will see the English
                version (fallback).
              </p>
            ) : null}
            <Field
              label="Title (Bahasa Indonesia)"
              htmlFor="title-id"
              hint="Optional. Falls back to the English title when empty."
            >
              <Input
                id="title-id"
                className="h-9 rounded-lg"
                value={titleId}
                onChange={(event) => setTitleId(event.target.value)}
                maxLength={255}
              />
            </Field>
            <Field
              label="Excerpt (Bahasa Indonesia)"
              htmlFor="excerpt-id"
              hint="Optional. Falls back to the English excerpt when empty (max 1000 characters)."
            >
              <Textarea
                id="excerpt-id"
                rows={3}
                className="min-h-20 rounded-lg"
                value={excerptId}
                onChange={(event) => setExcerptId(event.target.value)}
                maxLength={1000}
              />
            </Field>
            <Field
              label="Content (Bahasa Indonesia)"
              hint="Optional. Falls back to the English content when empty."
            >
              <RichTextEditor
                key="editor-id"
                name={null}
                initialHtml={contentId}
                onChange={setContentId}
                ariaLabel="Article content (Bahasa Indonesia)"
              />
            </Field>
          </div>
        )}
      </FormSection>

      <FormSection
        title="Link"
        description="The article URL: /en/articles/<slug> and /id/articles/<slug> (same slug per product)."
      >
        <Field
          label="Slug"
          htmlFor="slug"
          hint="Lowercase letters, numbers, dashes — unique per product. Auto-filled from the English title."
        >
          <Input
            id="slug"
            name="slug"
            className="h-9 rounded-lg font-mono text-sm"
            value={slug}
            onChange={(event) => {
              slugTouchedRef.current = true;
              setSlug(event.target.value);
            }}
            maxLength={255}
            required
          />
        </Field>
      </FormSection>

      <FormSection
        title="Media"
        description="Cover image shown on article cards and the article page."
      >
        <Field
          label="Cover image"
          htmlFor="coverImage"
          hint="Choose from the media library or paste an image URL."
        >
          <MediaUrlField
            id="coverImage"
            name="coverImage"
            defaultValue={initial?.coverImage}
          />
        </Field>
      </FormSection>

      <FormSection title="Publishing">
        <Field label="Status" htmlFor="status" hint="Only published articles appear on the website.">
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
      </FormSection>

      {state.error && <FormError message={state.error} />}

      <FormActions cancelHref="/admin/articles" pending={pending} />
    </form>
  );
}
