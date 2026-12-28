export type EngagementType = "project" | "permanent" | "compliance" | "process";

export interface EngagementModel {
  slug: string;
  type: EngagementType;
  bpo?: boolean;
}

export const ENGAGEMENT_MODELS: EngagementModel[] = [
  { slug: "project-seasonal-manpower-outsourcing", type: "project" },
  { slug: "recruitment-process-outsourcing-rpo", type: "permanent" },
  { slug: "employer-of-record", type: "compliance" },
  {
    slug: "business-process-outsourcing-bpo",
    type: "process",
    bpo: true,
  },
];

export function engagementTypeForSlug(slug: string): EngagementType | null {
  return ENGAGEMENT_MODELS.find((model) => model.slug === slug)?.type ?? null;
}

export const LEAD_TYPE_CODE = "MANPOWER_CONTACT";

export const LEAD_INTERESTS = [
  { value: "PROJECT_SEASONAL", key: "project" },
  { value: "RPO", key: "rpo" },
  { value: "EOR", key: "eor" },
  { value: "BPO", key: "bpo" },
  { value: "GENERAL", key: "general" },
] as const;

export type LeadInterest = (typeof LEAD_INTERESTS)[number]["value"];
