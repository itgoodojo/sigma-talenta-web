"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteLeadType } from "@/actions/lead-types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function DeleteLeadTypeButton({
  id,
  itemName,
  redirectTo,
  label = "Delete",
}: {
  id: string;
  itemName: string;
  redirectTo?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="destructive"
          size="sm"
          disabled={pending}
          className="h-8 rounded-full px-3.5"
        >
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete “{itemName}”?</DialogTitle>
          <DialogDescription>
            This action cannot be undone. Lead types that already have leads cannot be
            deleted — set the status to INACTIVE instead.
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}
        <DialogFooter>
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-full px-5"
              disabled={pending}
            >
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            className="h-10 rounded-full px-5"
            disabled={pending}
            onClick={() => {
              start(async () => {
                const result = await deleteLeadType(id);
                if (result.error) {
                  setError(result.error);
                  toast.error(result.error);
                  return;
                }
                setOpen(false);
                toast.success("Lead type deleted.");
                if (redirectTo) router.push(redirectTo);
                router.refresh();
              });
            }}
          >
            {pending ? "Deleting…" : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
