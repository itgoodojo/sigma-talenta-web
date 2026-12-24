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

export interface ChapterService {
  title: string;
  slug: string;
  shortDescription: string;
}

/**
 * Official service catalogue for the Sigma Talenta Group portal.
 * Hard-coded on purpose: the group site displays the canonical list for each
 * brand, independent of the brand sites' own CMS entries.
 */
export const CHAPTER_SERVICES: Record<ChapterSlug, ChapterService[]> = {
  professional: [
    {
      title: "Tax & Bookkeeping Services",
      slug: "tax-bookkeeping-services",
      shortDescription:
        "Tax compliance support and orderly bookkeeping handled by one team.",
    },
    {
      title: "Accounting Process Outsourcing",
      slug: "accounting-process-outsourcing",
      shortDescription:
        "Day-to-day accounting processes managed by an experienced team.",
    },
    {
      title: "Payroll Services Outsourcing",
      slug: "payroll-services-outsourcing",
      shortDescription:
        "Monthly payroll calculations, deductions, and reporting handled for you.",
    },
    {
      title: "Finance Management Services",
      slug: "finance-management-services",
      shortDescription:
        "Cash flow, budgeting, and financial reporting kept under control.",
    },
    {
      title: "Corporate Compliance & License Services",
      slug: "corporate-compliance-license-services",
      shortDescription:
        "Company compliance and business licensing kept accurate and on time.",
    },
  ],
  manpower: [
    {
      title: "Project / Seasonal Manpower Outsourcing",
      slug: "project-seasonal-manpower-outsourcing",
      shortDescription:
        "Managed workforce for project, seasonal, or peak-demand needs.",
    },
    {
      title: "Recruitment Process Outsourcing (RPO)",
      slug: "recruitment-process-outsourcing-rpo",
      shortDescription:
        "End-to-end recruitment handled by a dedicated sourcing team.",
    },
    {
      title: "Employer of Record (EOR)",
      slug: "employer-of-record",
      shortDescription:
        "Compliant employment, payroll, and administration without a local entity.",
    },
    {
      title: "Business Process Outsourcing (BPO)",
      slug: "business-process-outsourcing-bpo",
      shortDescription:
        "Recurring business processes run by a trained, supervised team.",
    },
  ],
  hospitality: [
    {
      title: "Cleaning Services",
      slug: "cleaning-services",
      shortDescription: "Cleaning teams for hotels, venues, and commercial facilities.",
    },
    {
      title: "Security Services",
      slug: "security-services",
      shortDescription: "Trained security personnel for guest, asset, and site protection.",
    },
    {
      title: "Front Office Services Outsourcing",
      slug: "front-office-services-outsourcing",
      shortDescription: "Front desk and guest reception teams for hospitality venues.",
    },
    {
      title: "Housekeeping Services",
      slug: "housekeeping-services",
      shortDescription: "Housekeeping teams for rooms, public areas, and back-of-house.",
    },
    {
      title: "Driver Services",
      slug: "driver-services",
      shortDescription: "Professional drivers for guest transfers and daily operations.",
    },
    {
      title: "Food & Beverages",
      slug: "food-beverages",
      shortDescription: "F&B service teams for restaurants, banquets, and hotel outlets.",
    },
    {
      title: "Guest Attendant Services",
      slug: "guest-attendant-services",
      shortDescription: "Attentive guest attendants for lobbies, events, and facilities.",
    },
    {
      title: "Daily Worker",
      slug: "daily-worker",
      shortDescription: "Flexible daily staff for short-term and event-based needs.",
    },
  ],
};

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
