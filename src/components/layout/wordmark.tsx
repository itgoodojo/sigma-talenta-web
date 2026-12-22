import { cn } from "@/lib/utils";

/** Three-diamond mark: one diamond per chapter in its own brand color. */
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
        fill="var(--ch-professional)"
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

/** Parent wordmark: group mark + SIGMA TALENTA in the parent's pine/emerald identity. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-heading text-xl leading-none tracking-[-0.02em] text-ink",
        className,
      )}
    >
      <GroupMark className="size-[1.35em]" />
      <span className="inline-flex items-baseline gap-[0.35em]">
        <span className="font-semibold">SIGMA</span>
        <span className="font-normal text-brand-deep">TALENTA</span>
      </span>
    </span>
  );
}
