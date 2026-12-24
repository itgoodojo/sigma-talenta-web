"use client";

import { useState, useTransition } from "react";
import { Check, Copy, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createResetLink } from "@/actions/users";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime } from "@/lib/admin";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * Asks the API for a one-time reset token, then shows the full reset URL once
 * with a copy button. The raw token is never stored server-side.
 */
export function ResetLinkButton({
  userId,
  userName,
  iconOnly = false,
}: {
  userId: string;
  userName: string;
  /** Compact icon-only trigger (used in dense tables); labelled by default. */
  iconOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<{ url: string; expiresAt: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  function generate() {
    start(async () => {
      const res = await createResetLink(userId);
      if (res.error || !res.url) {
        toast.error(res.error ?? "Could not generate reset link.");
        return;
      }
      setResult({ url: res.url, expiresAt: res.expiresAt ?? "" });
      setCopied(false);
      setOpen(true);
    });
  }

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.url);
      setCopied(true);
      toast.success("Reset link copied.");
    } catch {
      toast.error("Copy failed — select and copy the link manually.");
    }
  }

  return (
    <>
      {iconOnly ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-8 rounded-full"
              onClick={generate}
              disabled={pending}
              aria-label={
                pending ? "Generating reset link…" : `Reset link for ${userName}`
              }
              title="Reset link"
            >
              {pending ? (
                <Loader2 aria-hidden className="size-3.5 animate-spin" />
              ) : (
                <KeyRound aria-hidden className="size-3.5" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">Reset link</TooltipContent>
        </Tooltip>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 rounded-full px-3.5"
          onClick={generate}
          disabled={pending}
        >
          <KeyRound aria-hidden className="size-3.5" />
          {pending ? "Generating…" : "Reset link"}
        </Button>
      )}

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setResult(null);
            setCopied(false);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Reset link for {userName}</DialogTitle>
            <DialogDescription>
              This link is shown once. Send it to the user — it works for one
              password reset and expires{" "}
              {result?.expiresAt ? formatDateTime(result.expiresAt) : "in 24 hours"}.
              Generating a new link invalidates earlier links.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                readOnly
                aria-label="Reset link"
                value={result?.url ?? ""}
                onFocus={(event) => event.currentTarget.select()}
                className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-muted/40 px-3 font-mono text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <Button
                type="button"
                variant="outline"
                className="h-9 shrink-0 gap-1.5 rounded-full px-3.5"
                onClick={copy}
              >
                {copied ? (
                  <Check aria-hidden className="size-3.5" />
                ) : (
                  <Copy aria-hidden className="size-3.5" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              The raw token is never stored — if you lose this link, generate a new one.
            </p>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" className="h-10 rounded-full px-5">
                Done
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
