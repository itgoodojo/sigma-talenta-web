import { ApiRequestError } from "@/lib/api";

const MESSAGES: Record<string, string> = {
  VALIDATION_ERROR: "Invalid input. Check your fields.",
  INVALID_PARAMETER: "Invalid value.",
  CONFLICT: "A record with that slug or email already exists.",
  FORBIDDEN: "You don't have permission to do that.",
  UNAUTHORIZED: "Session expired. Please sign in again.",
  ACCOUNT_DISABLED: "This account is disabled.",
  INVALID_CREDENTIALS: "Invalid email or password.",
  INVALID_CURRENT_PASSWORD: "Current password is incorrect.",
  INVALID_RESET_TOKEN: "This reset link is invalid or has expired.",
  CANNOT_MODIFY_SELF: "You cannot change your own role, product or status.",
  LAST_SUPER_ADMIN: "At least one active SUPER_ADMIN is required.",
  TOO_MANY_REQUESTS: "Too many attempts. Please try again later.",
  RESOURCE_NOT_FOUND: "Record not found.",
  PRODUCT_NOT_FOUND: "Product not found.",
  LEAD_TYPE_NOT_FOUND: "Lead type not found.",
  LEAD_TYPE_INACTIVE: "This form is no longer accepting submissions.",
  LEAD_TYPE_PRODUCT_MISMATCH: "This form is not available on this site.",
  RATE_LIMITED: "Too many submissions. Please try again later.",
  FILE_TOO_LARGE: "File is too large (max 10 MB).",
  FILE_REQUIRED: "Please choose a file.",
  INTERNAL_SERVER_ERROR: "Something went wrong.",
};

/**
 * Flatten the API's `error.details` into "field: reason" pairs so a
 * VALIDATION_ERROR says which field failed instead of a generic message.
 */
function detailText(details: unknown): string | null {
  if (!details) return null;
  if (typeof details === "string") return details;
  if (Array.isArray(details)) {
    const parts = details
      .map((d) => {
        if (typeof d === "string") return d;
        if (d && typeof d === "object") {
          const o = d as Record<string, unknown>;
          const path = Array.isArray(o.path) ? o.path.join(".") : o.field ?? o.param;
          const msg = o.message ?? o.msg;
          if (path && msg) return `${String(path)}: ${String(msg)}`;
          if (msg) return String(msg);
        }
        return null;
      })
      .filter(Boolean);
    return parts.length ? parts.join("; ") : null;
  }
  if (typeof details === "object") {
    const parts = Object.entries(details as Record<string, unknown>)
      .map(([k, v]) => {
        const msg = Array.isArray(v) ? v.join(", ") : String(v);
        return msg ? `${k}: ${msg}` : null;
      })
      .filter(Boolean);
    return parts.length ? parts.join("; ") : null;
  }
  return null;
}

export function actionMessage(e: unknown): string {
  if (e instanceof ApiRequestError) {
    const base = MESSAGES[e.code] ?? e.message;
    const detail = detailText(e.details);
    return detail ? `${base} (${detail})` : base;
  }
  return "Something went wrong.";
}
