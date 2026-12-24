/** The three specialist brands of Sigma Talenta Group. Mirrors the `chapters` rows seeded for MAIN. */
export const CHAPTER_SLUGS = ["professional", "manpower", "hospitality"] as const;

export type ChapterSlug = (typeof CHAPTER_SLUGS)[number];

export type ChapterAccent = "brass" | "steel" | "terracotta";

export const CHAPTER_ACCENTS: Record<ChapterSlug, ChapterAccent> = {
  professional: "brass",
  manpower: "steel",
  hospitality: "terracotta",
};

export const CHAPTER_NAMES: Record<ChapterSlug, string> = {
  professional: "Sigma Professional",
  manpower: "Sigma Manpower",
  hospitality: "Sigma Hospitality",
};

export interface ChapterFallback {
  tagline: string;
  summary: string;
  highlights: string[];
  productCode: string;
}

/**
 * Static content used when the CMS API is unreachable or does not expose the
 * chapters endpoint yet (older API deployments). Keeps the brand pages fully
 * rendered instead of 404-ing.
 */
export const CHAPTER_FALLBACK: Record<ChapterSlug, ChapterFallback> = {
  professional: {
    tagline: "Back office managed end to end.",
    summary:
      "Tax, accounting, bookkeeping, financial management, and payroll handled by one accountable team — so your records stay accurate and your obligations stay on time.",
    highlights: [
      "Monthly tax & compliance",
      "Accounting & bookkeeping",
      "Financial management & payroll",
    ],
    productCode: "PROFESSIONAL",
  },
  manpower: {
    tagline: "A workforce that is managed, not just supplied.",
    summary:
      "Payroll outsourcing, HR operations, manpower outsourcing, employer of record, and technical services — with contracts, industrial relations, and compliance handled by one team.",
    highlights: [
      "Payroll & HR operations outsourcing",
      "Manpower outsourcing & employer of record",
      "Engineering technical, housekeeping, security, cleaning",
    ],
    productCode: "MANPOWER",
  },
  hospitality: {
    tagline: "The right people at every point of service.",
    summary:
      "Sourcing, training, and managing hospitality teams for hotels, restaurants, and facility operators — from housekeeping to guest-facing service.",
    highlights: [
      "Hotel & F&B staffing",
      "Housekeeping & guest services",
      "Training & supervision",
    ],
    productCode: "HOSPITALITY",
  },
};

export interface ServiceFallback {
  title: string;
  shortDescription: string;
}

/** Static service catalogue mirrors the seeders; used when the API returns none. */
export const CHAPTER_SERVICE_FALLBACK: Record<ChapterSlug, ServiceFallback[]> = {
  professional: [
    {
      title: "Tax Compliance & Advisory",
      shortDescription:
        "Accurate tax reporting and practical advisory, aligned with current Indonesian regulations.",
    },
    {
      title: "Accounting & Financial Statements",
      shortDescription:
        "Financial statements that show the real condition and performance of your business.",
    },
    {
      title: "Bookkeeping",
      shortDescription:
        "Accurate, orderly transaction records that stay audit-ready all year round.",
    },
    {
      title: "Financial Management",
      shortDescription:
        "Cash flow, receivables, payables, and reconciliation kept under control.",
    },
    {
      title: "Payroll & HR Administration",
      shortDescription:
        "Salary components, PPh 21, and BPJS administration handled end to end.",
    },
  ],
  manpower: [
    {
      title: "Payroll Outsourcing",
      shortDescription:
        "Accurate monthly payroll, tax deductions, and BPJS administration handled for you.",
    },
    {
      title: "HR Operations Outsourcing",
      shortDescription:
        "Day-to-day HR administration, contracts, and employee records handled by a dedicated team.",
    },
    {
      title: "Manpower Outsourcing",
      shortDescription:
        "Managed contract workforce supplied, supervised, and administered by Sigma.",
    },
    {
      title: "Employer of Record (EOR)",
      shortDescription:
        "Hire and pay staff in Indonesia through Sigma while your entity is being established.",
    },
    {
      title: "Engineering Technical Services",
      shortDescription:
        "Skilled engineering personnel, supervision, and project support for technical operations.",
    },
    {
      title: "Housekeeping Services",
      shortDescription:
        "Housekeeping teams with professional supervision for consistently clean facilities.",
    },
    {
      title: "Security Services",
      shortDescription:
        "Dedicated security units, assessments, and certified training for a safer environment.",
    },
    {
      title: "Cleaning Services",
      shortDescription:
        "Residential, commercial, deep, and post-construction cleaning delivered with care.",
    },
  ],
  hospitality: [
    {
      title: "Hotel & F&B Staffing",
      shortDescription:
        "Front office, F&B service, kitchen, and banquet staff matched to your property.",
    },
    {
      title: "Housekeeping & Public Area Teams",
      shortDescription:
        "Room attendants and public-area crews who keep your property guest-ready.",
    },
    {
      title: "Guest Services & Front Office Support",
      shortDescription:
        "Guest relations, reception, and concierge support that carries your service standards.",
    },
    {
      title: "Event & Banquet Crew",
      shortDescription:
        "Flexible, event-ready crews for banquets, conferences, and seasonal peaks.",
    },
    {
      title: "Training & Service Standards",
      shortDescription:
        "Practical hospitality training that lifts service quality across the team.",
    },
    {
      title: "On-site Supervisory Management",
      shortDescription:
        "Experienced supervisors who manage rosters, quality, and escalations on site.",
    },
  ],
};

/** Map a product code (article/client ownership) to its public brand page slug. */
export const PRODUCT_CODE_TO_CHAPTER: Record<string, ChapterSlug> = {
  PROFESSIONAL: "professional",
  MANPOWER: "manpower",
  HOSPITALITY: "hospitality",
};

/** Returns the brand page slug for a product code; MAIN (group) returns null. */
export function chapterSlugForProductCode(
  code: string | null | undefined,
): ChapterSlug | null {
  if (!code) return null;
  return PRODUCT_CODE_TO_CHAPTER[code.toUpperCase()] ?? null;
}

export function isChapterSlug(value: string): value is ChapterSlug {
  return (CHAPTER_SLUGS as readonly string[]).includes(value);
}

export function chapterSubdomain(slug: ChapterSlug): string {
  return `https://${slug}.sigma-talenta.com`;
}

export interface ChapterLogo {
  /** Horizontal lockup (emblem + wordmark) for light surfaces. */
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Standalone emblem (no wordmark) for compact surfaces like nav cards. */
  emblem: { src: string; darkSrc: string; width: number; height: number };
}

/** Brand artwork per division (from public/brand/<slug>/). */
export const CHAPTER_LOGOS: Record<ChapterSlug, ChapterLogo> = {
  professional: {
    src: "/brand/professional/horizontal.svg",
    alt: "Sigma Professional",
    width: 1100,
    height: 404,
    emblem: {
      src: "/brand/professional/emblem.svg",
      darkSrc: "/brand/professional/emblem-dark.svg",
      width: 344,
      height: 247,
    },
  },
  manpower: {
    src: "/brand/manpower/horizontal.svg",
    alt: "Sigma Manpower",
    width: 1100,
    height: 404,
    emblem: {
      src: "/brand/manpower/emblem.svg",
      darkSrc: "/brand/manpower/emblem-dark.svg",
      width: 344,
      height: 247,
    },
  },
  hospitality: {
    src: "/brand/hospitality/horizontal.svg",
    alt: "Sigma Hospitality",
    width: 1100,
    height: 404,
    emblem: {
      src: "/brand/hospitality/emblem.svg",
      darkSrc: "/brand/hospitality/emblem-dark.svg",
      width: 344,
      height: 247,
    },
  },
};

export function chapterLogo(slug: string): ChapterLogo {
  return isChapterSlug(slug) ? CHAPTER_LOGOS[slug] : CHAPTER_LOGOS.professional;
}
