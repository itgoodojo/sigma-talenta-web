/**
 * Public env. Values are inlined at build time, and an unset Docker build-arg
 * yields "" (not undefined) — so use `||` to treat empty strings as missing.
 */
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.sigma-talenta.com";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3202";

/** Product code for this app (sigma-talenta.com — the group portal). */
export const PRODUCT_CODE = "MAIN";
