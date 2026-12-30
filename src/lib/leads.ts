import type { LeadStatus } from "@/lib/types";

export const BOARD_STATUSES: LeadStatus[] = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL",
  "CLOSED",
  "LOST",
];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  PROPOSAL: "Proposal",
  CLOSED: "Closed (won)",
  LOST: "Lost",
  SPAM: "Spam",
};

const ACTIVE_PIPELINE = new Set(["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL"]);

/** True when a follow-up date is in the past and the lead is still active. */
export function isFollowUpOverdue(followUpAt: string | null, status: string): boolean {
  if (!followUpAt || !ACTIVE_PIPELINE.has(status)) return false;
  const time = new Date(followUpAt).getTime();
  return !Number.isNaN(time) && time < Date.now();
}
