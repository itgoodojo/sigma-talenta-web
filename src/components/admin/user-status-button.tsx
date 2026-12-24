"use client";

import { useActionState, useState } from "react";
import { UserCheck, UserX } from "lucide-react";
import {
  changeUserStatus,
  type UserStatusState,
} from "@/actions/users";
import { FormError } from "@/components/admin/form-controls";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { AdminUser } from "@/lib/types";

export function UserStatusButton({
  user,
  isSelf,
  iconOnly = false,
}: {
  user: Pick<AdminUser, "id" | "name" | "status">;
  isSelf: boolean;
  /** Compact icon-only trigger (used in dense tables); labelled by default. */
  iconOnly?: boolean;
}) {
  const nextStatus = user.status === "ACTIVE" ? "DISABLED" : "ACTIVE";
  const action = changeUserStatus.bind(null, user.id, nextStatus);
  const [state, formAction, pending] = useActionState<UserStatusState, FormData>(
    action,
    {},
  );
  const [open, setOpen] = useState(false);
  const deactivating = nextStatus === "DISABLED";
  const label = deactivating ? "Deactivate" : "Activate";
  const tooltip = deactivating ? "Deactivate user" : "Activate user";

  const statusIcon = deactivating ? (
    <UserX aria-hidden className="size-3.5" />
  ) : (
    <UserCheck aria-hidden className="size-3.5" />
  );

  if (isSelf) {
    const disabledButton = (
      <Button
        type="button"
        variant="outline"
        size={iconOnly ? "icon" : "sm"}
        disabled
        aria-label={`${label} (your own account)`}
        title="You cannot change your own status"
        className={iconOnly ? "size-8 rounded-full" : "h-8 rounded-full px-3"}
      >
        {iconOnly ? statusIcon : label}
      </Button>
    );
    if (!iconOnly) return disabledButton;
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span tabIndex={0} className="inline-flex rounded-full" aria-label="You cannot change your own status">
            {disabledButton}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top">You cannot change your own status</TooltipContent>
      </Tooltip>
    );
  }

  const trigger = (
    <Button
      type="button"
      variant="outline"
      size={iconOnly ? "icon" : "sm"}
      className={iconOnly ? "size-8 rounded-full" : "h-8 rounded-full px-3"}
      aria-label={`${label} ${user.name}`}
      title={tooltip}
      onClick={() => setOpen(true)}
    >
      {iconOnly ? (
        statusIcon
      ) : (
        <>
          {statusIcon}
          {label}
        </>
      )}
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {iconOnly ? (
        <Tooltip>
          <TooltipTrigger asChild>{trigger}</TooltipTrigger>
          <TooltipContent side="top">{tooltip}</TooltipContent>
        </Tooltip>
      ) : (
        trigger
      )}
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {label} &ldquo;{user.name}&rdquo;?
          </DialogTitle>
          <DialogDescription>
            {deactivating
              ? "The account keeps its history and can be reactivated later. The user is signed out immediately and cannot sign in until activated again."
              : "The user will be able to sign in again with their existing password."}
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3">
          {state.error && <FormError message={state.error} />}
          <DialogFooter>
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              variant={deactivating ? "destructive" : "default"}
              disabled={pending}
              className="h-10 rounded-full px-5"
            >
              {pending ? "Saving…" : label}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
