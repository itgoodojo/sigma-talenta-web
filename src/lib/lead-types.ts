import type { LeadFieldDef, LeadType } from "@/lib/types";

export type ContactLeadType = Pick<
  LeadType,
  "code" | "name" | "description" | "fieldSchema"
> & { id?: string };

export type ContactUtm = Partial<
  Record<"source" | "medium" | "campaign" | "content" | "term", string>
>;

export const FALLBACK_LEAD_TYPES: ContactLeadType[] = [
  {
    code: "GENERAL_CONTACT",
    name: "General Contact",
    description: "General enquiries submitted from the sigma-talenta.com contact form.",
    fieldSchema: {
      core: { emailRequired: true },
      fields: [
        {
          key: "company",
          label: "Company",
          type: "string",
          required: false,
          maxLength: 200,
        },
        {
          key: "interest",
          label: "Chapter of interest",
          type: "enum",
          required: false,
          options: ["GENERAL", "PROFESSIONAL", "MANPOWER", "HOSPITALITY"],
        },
      ],
    },
  },
];

/** Localized labels for the seeded GENERAL_CONTACT field keys. */
export function fallbackFieldLabel(
  field: LeadFieldDef,
  labels: { company: string; interest: string },
): string {
  if (field.key === "company") return labels.company;
  if (field.key === "interest") return labels.interest;
  return field.label;
}
