"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { updateMediaMetadata, type MediaMetadataState } from "@/actions/media";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FormError } from "@/components/admin/form-controls";
import type { Media } from "@/lib/types";

export function MediaMetadataEditor({
  media,
  folders,
}: {
  media: Media;
  folders: string[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    updateMediaMetadata.bind(null, media.id),
    {} as MediaMetadataState,
  );

  useEffect(() => {
    if (!state.ok) return;
    router.refresh();
    const timer = window.setTimeout(() => setOpen(false), 1200);
    return () => window.clearTimeout(timer);
  }, [state, router]);

  const datalistId = `media-folders-${media.id}`;

  return (
    <div className="mt-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="h-8 rounded-full px-3.5"
      >
        <Pencil aria-hidden className="size-3.5" />
        {open ? "Close details" : "Edit details"}
      </Button>

      {open ? (
        <form
          action={formAction}
          className="mt-3 space-y-3 rounded-xl border border-border/70 bg-muted/20 p-3"
        >
          <Field
            label="Alt text"
            htmlFor={`alt-${media.id}`}
            hint="Describe the image for accessibility and search (max 255)."
          >
            <Input
              id={`alt-${media.id}`}
              name="altText"
              defaultValue={media.altText ?? ""}
              maxLength={255}
              className="h-9 rounded-lg"
              placeholder="e.g. Tim Sigma Talenta berdiskusi"
            />
          </Field>
          <Field
            label="Folder"
            htmlFor={`folder-${media.id}`}
            hint="Group media by section (max 100)."
          >
            <Input
              id={`folder-${media.id}`}
              name="folder"
              defaultValue={media.folder ?? "general"}
              maxLength={100}
              required
              list={datalistId}
              className="h-9 rounded-lg"
            />
            <datalist id={datalistId}>
              {folders.map((folder) => (
                <option key={folder} value={folder} />
              ))}
            </datalist>
          </Field>
          <Field
            label="Tags"
            htmlFor={`tags-${media.id}`}
            hint="Comma-separated, max 10 tags, 30 characters each."
          >
            <Input
              id={`tags-${media.id}`}
              name="tags"
              defaultValue={(media.tags ?? []).join(", ")}
              className="h-9 rounded-lg"
              placeholder="hero, team, article"
            />
          </Field>

          {state.error ? <FormError message={state.error} /> : null}
          {state.ok ? (
            <p
              role="status"
              className="text-xs font-medium text-emerald-700 dark:text-emerald-300"
            >
              Saved.
            </p>
          ) : null}

          <div className="flex items-center gap-2">
            <Button
              type="submit"
              size="sm"
              disabled={pending}
              className="h-8 rounded-full px-4"
            >
              {pending ? "Saving…" : "Save details"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
              className="h-8 rounded-full px-3"
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
