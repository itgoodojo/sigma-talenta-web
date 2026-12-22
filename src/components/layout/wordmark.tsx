import { cn } from "@/lib/utils";

/** Text wordmark used until the final Sigma Talenta logo asset is supplied. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-[0.35em] font-heading text-xl leading-none tracking-[-0.02em] text-navy",
        className,
      )}
    >
      <span className="font-semibold">SIGMA</span>
      <span className="font-normal text-brass-deep">TALENTA</span>
    </span>
  );
}
