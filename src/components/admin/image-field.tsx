"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { ImagePlus, UploadCloud, X } from "lucide-react";
import { uploadLibraryFile } from "@/actions/media";
import { Field, FormError } from "@/components/admin/form-controls";
import { mediaUrl } from "@/lib/media";
import { cn } from "@/lib/utils";

const ACCEPT = "image/png,image/jpeg,image/webp";

/**
 * Image picker backed by the media library. Uploads the chosen file through a
 * server action and stores the returned URL in a hidden input (`name`).
 */
export function ImageField({
  name,
  label,
  hint,
  defaultValue,
  required = false,
  aspect = "logo",
  previewAlt = "",
}: {
  name: string;
  label: string;
  hint?: string;
  defaultValue?: string | null;
  required?: boolean;
  aspect?: "logo" | "photo" | "cover";
  previewAlt?: string;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPT.split(",").includes(file.type)) {
      setError("Use a PNG, JPG or WEBP image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be 2 MB or smaller.");
      return;
    }
    const fd = new FormData();
    fd.append("file", file);
    startTransition(async () => {
      const res = await uploadLibraryFile(fd);
      if (res.error) {
        setError(res.error);
        return;
      }
      setUrl(res.url ?? "");
      setError(null);
      if (inputRef.current) inputRef.current.value = "";
    });
  }

  return (
    <Field label={label} hint={hint}>
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-wrap items-start gap-4">
        <div
          className={cn(
            "flex shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-white",
            aspect === "logo"
              ? "h-20 w-44 border-border p-2"
              : aspect === "cover"
                ? "aspect-video w-56 border-border bg-muted"
                : "h-24 w-20 border-border bg-muted",
          )}
        >
          {url ? (
            <Image
              src={mediaUrl(url)}
              alt={previewAlt}
              width={aspect === "logo" ? 160 : aspect === "cover" ? 320 : 96}
              height={aspect === "logo" ? 64 : aspect === "cover" ? 180 : 120}
              unoptimized
              className={cn(
                aspect === "logo"
                  ? "max-h-14 w-auto object-contain"
                  : "h-full w-full object-cover",
              )}
            />
          ) : (
            <span className="flex flex-col items-center gap-1 text-[11px] text-muted-foreground">
              <ImagePlus aria-hidden className="size-5" />
              No image
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-brand/50 hover:bg-muted/50",
                pending && "pointer-events-none opacity-60",
              )}
            >
              <UploadCloud aria-hidden className="size-3.5" />
              {pending ? "Uploading…" : url ? "Replace image" : "Upload image"}
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                className="sr-only"
                onChange={(event) => handleFile(event.target.files?.[0])}
              />
            </label>
            {url && !required ? (
              <button
                type="button"
                onClick={() => setUrl("")}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-destructive"
              >
                <X aria-hidden className="size-3.5" />
                Remove
              </button>
            ) : null}
          </div>

          {hint ? null : (
            <p className="text-xs leading-5 text-muted-foreground">
              PNG, JPG or WEBP up to 2 MB. A transparent PNG looks best on the white tile.
            </p>
          )}
          {!url && required ? (
            <p className="text-xs text-muted-foreground">
              An image is required here.
            </p>
          ) : null}
          {error ? <FormError message={error} /> : null}
        </div>
      </div>
    </Field>
  );
}
