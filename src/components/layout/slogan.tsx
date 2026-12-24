import { cn } from "@/lib/utils";
import { BRAND_SLOGAN } from "@/lib/brand";

/**
 * Company tagline. `display` is the hero line under a headline (heading font,
 * flanking hairlines); `compact` is for the footer / small contexts.
 */
export function SloganLine({
  variant = "display",
  className,
}: {
  variant?: "display" | "compact";
  className?: string;
}) {
  if (variant === "compact") {
    return (
      <p
        className={cn(
          "font-mono text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-group-blue",
          className,
        )}
      >
        {BRAND_SLOGAN}
      </p>
    );
  }

  return (
    <p
      className={cn(
        "inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-heading text-lg leading-snug font-semibold tracking-[0.01em] text-group-blue sm:text-xl",
        className,
      )}
    >
      <span aria-hidden className="hidden h-px w-8 bg-group-blue/35 sm:block" />
      {BRAND_SLOGAN}
      <span aria-hidden className="hidden h-px w-8 bg-group-blue/35 sm:block" />
    </p>
  );
}
