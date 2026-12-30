import { SITE_URL } from "@/lib/env";

/**
 * Media URLs from the API may be relative (`/uploads/...`, local storage) or
 * absolute (S3/R2). Relative URLs are proxied through this app (`/uploads/*`
 * rewrite in next.config.ts), so they stay same-origin; absolute URLs pass
 * through unchanged.
 */
export function mediaUrl(url: string): string {
  if (/^https?:\/\//.test(url)) return url;
  return url.startsWith("/") ? url : `/${url}`;
}

/** Absolute public URL used by the Copy URL button / Open Graph images. */
export function absoluteMediaUrl(url: string): string {
  if (/^https?:\/\//.test(url)) return url;
  return `${SITE_URL.replace(/\/$/, "")}${mediaUrl(url)}`;
}
