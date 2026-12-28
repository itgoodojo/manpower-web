"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitLead, type LeadFormState } from "@/actions/leads";
import { useI18n } from "@/i18n/provider";
import { LEAD_INTERESTS } from "@/lib/manpower-services";

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";
const labelClass = "block text-sm font-medium text-foreground";

export function LeadForm({ sourceUrl }: { sourceUrl: string }) {
  const [round, setRound] = useState(0);
  return (
    <LeadFormInner
      key={round}
      sourceUrl={sourceUrl}
      onReset={() => setRound((value) => value + 1)}
    />
  );
}

function LeadFormInner({
  sourceUrl,
  onReset,
}: {
  sourceUrl: string;
  onReset: () => void;
}) {
  const { dict } = useI18n();
  const t = dict.contact.form;
  const [state, action, pending] = useActionState<LeadFormState, FormData>(
    submitLead,
    {},
  );

  if (state.ok) {
    return (
      <div role="status" className="border-2 border-foreground/90 bg-card p-6">
        <CheckCircle2 aria-hidden className="size-6 text-accent" />
        <h3 className="mt-3 font-heading text-xl font-semibold">
          {t.successTitle}
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {t.successLead}
        </p>
        <Button type="button" variant="outline" className="mt-5" onClick={onReset}>
          {t.sendAnother}
        </Button>
      </div>
    );
  }

  const errorMessage =
    state.ok === false && state.code ? t.errors[state.code] : null;

  return (
    <form action={action} className="space-y-5">
      {errorMessage ? (
        <p
          role="alert"
          className="flex items-start gap-2 border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {errorMessage}
        </p>
      ) : null}

      <input type="hidden" name="sourceUrl" value={sourceUrl} />

      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
      >
        <label htmlFor="lead-website">Website</label>
        <input
          id="lead-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-name" className={labelClass}>
            {t.name} <span className="text-accent">*</span>
          </label>
          <input
            id="lead-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={150}
            autoComplete="name"
            className={`${fieldClass} mt-1.5`}
          />
        </div>
        <div>
          <label htmlFor="lead-company" className={labelClass}>
            {t.company}
          </label>
          <input
            id="lead-company"
            name="company"
            type="text"
            maxLength={200}
            autoComplete="organization"
            className={`${fieldClass} mt-1.5`}
          />
        </div>
        <div>
          <label htmlFor="lead-email" className={labelClass}>
            {t.email} <span className="text-accent">*</span>
          </label>
          <input
            id="lead-email"
            name="email"
            type="email"
            required
            maxLength={255}
            autoComplete="email"
            className={`${fieldClass} mt-1.5`}
          />
        </div>
        <div>
          <label htmlFor="lead-whatsapp" className={labelClass}>
            {t.whatsapp} <span className="text-accent">*</span>
          </label>
          <input
            id="lead-whatsapp"
            name="whatsapp"
            type="tel"
            required
            minLength={8}
            maxLength={32}
            inputMode="tel"
            autoComplete="tel"
            placeholder="08xx xxxx xxxx"
            pattern="[+0-9][0-9\s\-]{7,31}"
            className={`${fieldClass} mt-1.5`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="lead-interest" className={labelClass}>
          {t.interest}
        </label>
        <select
          id="lead-interest"
          name="interest"
          defaultValue="GENERAL"
          className={`${fieldClass} mt-1.5`}
        >
          {LEAD_INTERESTS.map((option) => (
            <option key={option.value} value={option.value}>
              {dict.contact.interestOptions[option.key]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="lead-message" className={labelClass}>
          {t.message} <span className="text-accent">*</span>
        </label>
        <textarea
          id="lead-message"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={4}
          placeholder={t.messagePlaceholder}
          className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="cta" disabled={pending}>
          {pending ? (
            <>
              <Loader2 aria-hidden className="size-4 animate-spin" />
              {t.sending}
            </>
          ) : (
            <>
              <Send aria-hidden className="size-4" />
              {t.submit}
            </>
          )}
        </Button>
        <p className="text-xs leading-5 text-muted-foreground">
          {dict.contact.formLead}
        </p>
      </div>
    </form>
  );
}
