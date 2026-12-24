const HAS_HTML_TAG = /<[a-z][\s\S]*>/i;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Article body HTML for rendering and for loading into the editor. Legacy rows
 * stored plain text with blank-line paragraphs; those are escaped and wrapped
 * in <p> so paragraphs do not collapse into one block. HTML passes through
 * (the API already sanitizes stored HTML).
 */
export function articleBodyHtml(content: string | null | undefined): string | null {
  if (!content) return null;
  const trimmed = content.trim();
  if (!trimmed) return null;
  if (HAS_HTML_TAG.test(trimmed)) return trimmed;
  return trimmed
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block.trim()).replace(/\n/g, "<br />")}</p>`)
    .join("");
}
