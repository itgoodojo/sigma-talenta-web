"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/** Compact icon-only row action with an accessible hover/focus label. */
export function IconActionLink({
  href,
  label,
  ariaLabel,
  icon,
}: {
  href: string;
  /** Short name shown on hover (also used as the native title). */
  label: string;
  ariaLabel?: string;
  icon: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          asChild
          variant="outline"
          size="icon"
          className="size-8 rounded-full"
        >
          <Link href={href} aria-label={ariaLabel ?? label} title={label}>
            {icon}
          </Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}
