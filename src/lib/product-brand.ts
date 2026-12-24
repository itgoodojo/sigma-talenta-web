import type { ProductRef } from "@/lib/types";

export const BRAND_DOTS: Record<string, string> = {
  MAIN: "bg-group-blue",
  PROFESSIONAL: "bg-ch-professional-2",
  MANPOWER: "bg-ch-manpower-2",
  HOSPITALITY: "bg-ch-hospitality-2",
};

/** Short brand label used in the admin console. */
export function brandLabel(product: Pick<ProductRef, "code" | "name">): string {
  if (product.code === "MAIN") return "Group — Sigma Talenta Group";
  return product.name.replace(/^Sigma Talenta /, "Sigma ");
}
