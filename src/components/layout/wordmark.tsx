import { cn } from "@/lib/utils";

/**
 * Parent emblem: angular crown/wings + outlined globe + base point.
 * Mirrors public/brand/sigma-talenta.svg so the corporate mark and the three
 * division logos share one construction (only the globe colour differs).
 */
export function ParentMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={cn("size-6 shrink-0", className)}
      fill="none"
    >
      <g fill="currentColor">
        <polygon points="57,8 5,41 15,57 30,49 43,36 57,29" />
        <polygon points="63,8 115,41 105,57 90,49 77,36 63,29" />
      </g>
      <circle
        cx="60"
        cy="68"
        r="25"
        stroke="var(--logo-globe, #0f6b52)"
        strokeWidth="6"
      />
      <g
        stroke="var(--logo-globe, #0f6b52)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M41.9 59.5 Q60 62.5 78.1 59.5" />
        <path d="M41.9 76.5 Q60 79.5 78.1 76.5" />
        <path d="M60 47.5 V88.5" />
      </g>
      <polygon points="46,100 74,100 60,116" fill="currentColor" />
    </svg>
  );
}

/**
 * Group grid accent (three diamonds, one per division). Secondary motif kept
 * for decorative use; the corporate mark is ParentMark.
 */
export function GroupMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 24"
      aria-hidden="true"
      className={cn("size-6 shrink-0", className)}
      fill="none"
    >
      <rect
        x="1.4"
        y="8.4"
        width="8"
        height="8"
        rx="1.6"
        transform="rotate(-45 5.4 12.4)"
        fill="var(--ch-professional-2)"
      />
      <rect
        x="7.4"
        y="10.4"
        width="8"
        height="8"
        rx="1.6"
        transform="rotate(-45 11.4 14.4)"
        fill="var(--ch-manpower)"
      />
      <rect
        x="13.4"
        y="2.4"
        width="8"
        height="8"
        rx="1.6"
        transform="rotate(-45 17.4 6.4)"
        fill="var(--ch-hospitality)"
      />
    </svg>
  );
}

/** Parent wordmark: emblem + SIGMA TALENTA in the pine/emerald identity. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-heading text-xl leading-none tracking-[-0.02em] text-ink",
        className,
      )}
    >
      <ParentMark className="size-[1.4em]" />
      <span className="inline-flex items-baseline gap-[0.35em]">
        <span className="font-semibold">SIGMA</span>
        <span className="font-normal text-brand-deep">TALENTA</span>
      </span>
    </span>
  );
}
