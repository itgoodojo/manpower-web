import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getPublicList } from "@/lib/api";
import type { TeamMember } from "@/lib/types";
import { Container } from "@/components/layout/container";
import { InnerHero } from "@/components/site/inner-hero";
import { CtaBand } from "@/components/site/cta-band";
import { getDictionary } from "@/i18n";
import { isLocale, localePath } from "@/i18n/config";
import { buildLocalizedMetadata } from "@/lib/seo";
import { mediaUrl } from "@/lib/media";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildLocalizedMetadata({
    locale,
    path: "/about-us",
    title: dict.about.metaTitle,
    description: dict.about.metaDescription,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  let team: TeamMember[] = [];
  try {
    team = (await getPublicList<TeamMember>("/team?page=1&limit=50")).items;
  } catch {
    team = [];
  }

  return (
    <>
      <InnerHero
        locale={locale}
        crumbs={[{ label: dict.nav.about }]}
        title={dict.about.title}
        lead={dict.about.lead}
      />

      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div className="space-y-5 text-[1.0625rem] leading-8 text-foreground/85">
            {dict.about.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div>
            <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
              {dict.about.principlesTitle}
            </h2>
            <ul className="mt-5 grid gap-px border-2 border-foreground/90 bg-foreground/25">
              {dict.about.principles.map((principle) => (
                <li key={principle.title} className="bg-card p-5">
                  <h3 className="font-heading text-lg font-semibold leading-6">
                    {principle.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    {principle.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {team.length > 0 ? (
          <section className="mt-14 border-t-2 border-foreground/90 pt-8">
            <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
              {dict.about.teamTitle}
            </h2>
            <p className="mt-2 max-w-[62ch] text-base leading-7 text-muted-foreground">
              {dict.about.teamLead}
            </p>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((member) => {
                const role = locale === "id" ? member.roleId : member.roleEn;
                const initials = member.name
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase() ?? "")
                  .join("");
                return (
                  <li
                    key={member.id}
                    className="flex items-center gap-4 border-2 border-foreground/90 bg-card p-4"
                  >
                    {member.photoUrl ? (
                      <div className="relative size-16 shrink-0 overflow-hidden border border-foreground/40 bg-muted">
                        <Image
                          src={mediaUrl(member.photoUrl)}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <span className="grid size-16 shrink-0 place-items-center border border-foreground/40 bg-flame-soft font-heading text-lg font-semibold text-accent">
                        {initials}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="font-heading text-base font-semibold leading-6">
                        {member.name}
                      </p>
                      <p className="mt-0.5 text-sm leading-5 text-muted-foreground">
                        {role}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </Container>

      <CtaBand
        title={dict.about.ctaTitle}
        lead={dict.about.ctaLead}
        buttonLabel={dict.about.ctaButton}
        href={localePath(locale, "/contact")}
      />
    </>
  );
}
