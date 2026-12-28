"use client";

import { useI18n } from "@/i18n/provider";
import { NotFoundView } from "@/components/not-found-view";

export default function LocaleNotFound() {
  const { locale, dict } = useI18n();
  return <NotFoundView copy={dict.notFound} locale={locale} />;
}
