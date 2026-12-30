const STYLES: Record<string, { wrap: string; dot: string }> = {
  PUBLISHED: {
    wrap: "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25",
    dot: "bg-emerald-500",
  },
  ACTIVE: {
    wrap: "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25",
    dot: "bg-emerald-500",
  },
  QUALIFIED: {
    wrap: "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25",
    dot: "bg-emerald-500",
  },
  NEW: {
    wrap: "bg-brand/10 text-brand-deep ring-brand/30",
    dot: "bg-brand",
  },
  CONTACTED: {
    wrap: "bg-sky-500/10 text-sky-800 ring-sky-600/20 dark:bg-sky-400/10 dark:text-sky-300 dark:ring-sky-400/25",
    dot: "bg-sky-500",
  },
  PROPOSAL: {
    wrap: "bg-indigo-500/10 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-400/10 dark:text-indigo-300 dark:ring-indigo-400/25",
    dot: "bg-indigo-500",
  },
  CLOSED: {
    wrap: "bg-muted text-muted-foreground ring-border",
    dot: "bg-muted-foreground/60",
  },
  LOST: {
    wrap: "bg-rose-500/10 text-rose-700 ring-rose-600/20 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-400/25",
    dot: "bg-rose-500",
  },
  SPAM: {
    wrap: "bg-destructive/10 text-destructive ring-destructive/20",
    dot: "bg-destructive",
  },
  DRAFT: {
    wrap: "bg-amber-500/10 text-amber-800 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/25",
    dot: "bg-amber-500",
  },
  INACTIVE: {
    wrap: "bg-muted text-muted-foreground ring-border",
    dot: "bg-muted-foreground/60",
  },
  ARCHIVED: {
    wrap: "bg-destructive/10 text-destructive ring-destructive/20 dark:bg-destructive/20",
    dot: "bg-destructive",
  },
  DISABLED: {
    wrap: "bg-muted text-muted-foreground ring-border",
    dot: "bg-muted-foreground/60",
  },
};

export function StatusBadge({ status }: { status: string }) {
  const style = STYLES[status] ?? {
    wrap: "bg-muted text-muted-foreground ring-border",
    dot: "bg-muted-foreground/60",
  };

  return (
    <span
      className={`inline-flex h-5 items-center gap-1.5 rounded-full px-2 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset ${style.wrap}`}
    >
      <span aria-hidden className={`size-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
