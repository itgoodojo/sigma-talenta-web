import data from "@/content/admin-guide.json";

export type GuideIcon =
  | "dashboard"
  | "articles"
  | "brands"
  | "clients"
  | "settings"
  | "team"
  | "leads"
  | "leadTypes"
  | "media"
  | "activity"
  | "admins"
  | "password"
  | "faq";

export type GuideTone = "tip" | "important" | "warning";

export interface GuideCallout {
  tone: GuideTone;
  title: string;
  text: string;
}

export interface GuideStep {
  title: string;
  text: string;
}

export interface GuideBullet {
  label: string;
  text: string;
}

export interface GuideImpact {
  action: string;
  result: string;
  note?: string;
}

export interface GuideFlow {
  name: string;
  steps: string[];
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface GuideSection {
  id: string;
  title: string;
  shortTitle?: string;
  icon: GuideIcon;
  path?: string;
  badge?: string;
  summary: string;
  paragraphs?: string[];
  bullets?: GuideBullet[];
  steps?: GuideStep[];
  callouts?: GuideCallout[];
  flows?: GuideFlow[];
  impact?: GuideImpact[];
  faqs?: GuideFaq[];
}

export interface AdminGuide {
  updated: string;
  title: string;
  intro: string;
  sections: GuideSection[];
}

/**
 * Panduan admin (hard-coded, Bahasa Indonesia). The JSON file is the single
 * source for both the /admin/panduan page and the downloadable PDF
 * (scripts/generate-admin-guide-pdf.mjs) — edit the JSON, then regenerate.
 */
const guide = data as AdminGuide;

export const ADMIN_GUIDE = guide;
export const ADMIN_GUIDE_SECTIONS = guide.sections;
export const ADMIN_GUIDE_UPDATED = guide.updated;
export const ADMIN_GUIDE_PDF_PATH = "/docs/panduan-admin-sigma-talenta.pdf";
