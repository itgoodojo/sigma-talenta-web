const STYLES: Record<string, string> = {
  emerald:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25",
  amber:
    "bg-amber-500/10 text-amber-800 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/25",
  red: "bg-destructive/10 text-destructive ring-destructive/20 dark:bg-destructive/20",
  muted: "bg-muted text-muted-foreground ring-border",
};

function toneFor(action: string): keyof typeof STYLES {
  if (action === "LOGIN_FAILED" || action === "DELETE") return "red";
  if (action.startsWith("PASSWORD_")) return "amber";
  if (
    action === "CREATE" ||
    action === "PUBLISH" ||
    action === "USER_CREATE" ||
    action === "LOGIN"
  ) {
    return "emerald";
  }
  if (action === "UPDATE" || action === "UNPUBLISH" || action === "USER_UPDATE") {
    return "amber";
  }
  return "muted";
}

export function ActionBadge({ action }: { action: string }) {
  return (
    <span
      className={`inline-flex h-5 items-center rounded-full px-2 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${STYLES[toneFor(action)]}`}
    >
      {action.replace(/_/g, " ")}
    </span>
  );
}
