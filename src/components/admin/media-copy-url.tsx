"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

async function writeClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  if (!ok) throw new Error("copy failed");
}

export function CopyUrlButton({ url }: { url: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  async function handleCopy() {
    try {
      await writeClipboard(url);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("error");
      window.setTimeout(() => setStatus("idle"), 3000);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy public URL for ${url}`}
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-medium text-foreground/75 transition-colors hover:border-brand/50 hover:text-foreground"
    >
      {status === "copied" ? (
        <Check aria-hidden className="size-3.5 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy aria-hidden className="size-3.5" />
      )}
      {status === "copied" ? "Copied!" : status === "error" ? "Copy failed" : "Copy URL"}
      <span role="status" className="sr-only">
        {status === "copied" ? "Public URL copied to clipboard" : ""}
      </span>
    </button>
  );
}
