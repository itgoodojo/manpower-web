import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
} from "@/lib/contact";

export function DetailSidebar({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <aside className="lg:sticky lg:top-24">
      <div className="border-2 border-foreground bg-navy p-6 text-white">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/60">
          {dict.common.contactTitle}
        </p>
        <h2 className="mt-2 font-heading text-xl font-semibold leading-snug">
          {dict.contact.title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-white/75">
          {dict.services.detail.ctaLead}
        </p>
        <div className="mt-5 flex flex-col gap-2.5">
          <Button
            asChild
            className="w-full justify-center bg-flame text-white hover:bg-flame/90 dark:text-accent-foreground"
          >
            <Link href={localePath(locale, "/contact")}>
              {dict.common.contactUs}
            </Link>
          </Button>
          <Button
            asChild
            variant="flame-outline"
            className="w-full justify-center text-white"
          >
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </Button>
        </div>
        <div className="mt-5 space-y-1 border-t border-white/15 pt-4 text-sm text-white/75">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/50">
            {dict.common.call}
          </p>
          <a
            href={`tel:${CONTACT_PHONE_TEL}`}
            className="block font-medium text-white hover:underline"
          >
            {CONTACT_PHONE_DISPLAY}
          </a>
        </div>
      </div>
    </aside>
  );
}
