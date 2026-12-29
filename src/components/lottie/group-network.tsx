"use client";

import { LottieFigure } from "@/components/lottie-figure";
import { cn } from "@/lib/utils";
import groupNetworkLight from "../../../public/lottie/group-network.json";
import groupNetworkDark from "../../../public/lottie/group-network-dark.json";

/**
 * Signature scene: one group node connected to three specialist brand nodes.
 * Purely decorative; size/spacing come from `className`.
 */
export function GroupNetwork({ className }: { className?: string }) {
  return (
    <LottieFigure
      light={groupNetworkLight}
      dark={groupNetworkDark}
      playOn="visible"
      staticFrame={200}
      testId="group-network-lottie"
      className={cn("mx-auto aspect-[2/1] w-full", className)}
    />
  );
}
