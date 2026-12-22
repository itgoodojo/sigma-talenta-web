"use client";

import { useActionState, useRef, useState } from "react";
import { CheckCircle2, UploadCloud } from "lucide-react";
import { uploadMedia, type MediaFormState } from "@/actions/media";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/admin/form-controls";
import { cn } from "@/lib/utils";

const initial: MediaFormState = {};

export function MediaUpload() {
  const [state, formAction, pending] = useActionState(uploadMedia, initial);
  const [fileName, setFileName] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <form action={formAction} className="space-y-3">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          const file = event.dataTransfer.files?.[0];
          if (!file || !inputRef.current) return;
          const transfer = new DataTransfer();
          transfer.items.add(file);
          inputRef.current.files = transfer.files;
          setFileName(file.name);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-6 text-center transition-colors hover:border-brass/50 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
          dragOver && "border-brass bg-accent/50",
        )}
      >
        <UploadCloud aria-hidden className="size-5 text-muted-foreground" />
        <span className="text-sm font-medium text-secondary">
          {fileName || "Choose a file or drop it here"}
        </span>
        <span className="text-xs text-muted-foreground">
          Images and documents up to 10 MB, stored in your media library.
        </span>
        <input
          ref={inputRef}
          type="file"
          name="file"
          required
          className="sr-only"
          onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          disabled={pending}
          className="h-9 rounded-full px-5"
        >
          {pending ? "Uploading…" : "Upload"}
        </Button>
        {state.ok && (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-300"
          >
            <CheckCircle2 aria-hidden className="size-4" />
            Uploaded.
          </span>
        )}
      </div>
      {state.error && <FormError message={state.error} />}
    </form>
  );
}
