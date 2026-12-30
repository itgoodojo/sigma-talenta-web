import {
  ArrowRightLeft,
  ClipboardList,
  Info,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  type LucideIcon,
} from "lucide-react";
import { formatDateTime } from "@/lib/admin";
import { cn } from "@/lib/utils";
import type { LeadActivity, LeadActivityType } from "@/lib/types";

const TYPE_META: Record<
  LeadActivityType,
  { label: string; icon: LucideIcon; tone: string }
> = {
  NOTE: {
    label: "Note",
    icon: MessageSquare,
    tone: "bg-muted text-foreground/75",
  },
  CALL: {
    label: "Call",
    icon: Phone,
    tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  EMAIL: {
    label: "Email",
    icon: Mail,
    tone: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
  WHATSAPP: {
    label: "WhatsApp",
    icon: MessageCircle,
    tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  TASK: {
    label: "Task",
    icon: ClipboardList,
    tone: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
  STATUS: {
    label: "Status",
    icon: ArrowRightLeft,
    tone: "bg-brand/10 text-brand-deep",
  },
  SYSTEM: {
    label: "System",
    icon: Info,
    tone: "bg-muted text-muted-foreground",
  },
};

export function LeadTimeline({ activities }: { activities: LeadActivity[] }) {
  if (!activities.length) {
    return (
      <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
        No activity yet. Notes, calls, emails, and status changes will appear here.
      </p>
    );
  }

  return (
    <ol className="space-y-3">
      {activities.map((activity) => {
        const meta = TYPE_META[activity.type] ?? TYPE_META.NOTE;
        const Icon = meta.icon;
        const statusMeta = activity.meta as { from?: string; to?: string };
        const statusLine =
          activity.type === "STATUS" && statusMeta.from && statusMeta.to
            ? `${statusMeta.from} → ${statusMeta.to}`
            : null;
        return (
          <li
            key={activity.id}
            className="flex gap-3 rounded-xl border border-border/70 bg-card px-3.5 py-3"
          >
            <span
              className={cn(
                "mt-0.5 grid size-8 shrink-0 place-items-center rounded-full",
                meta.tone,
              )}
            >
              <Icon aria-hidden className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <span className="font-semibold uppercase tracking-wide text-foreground/80">
                  {meta.label}
                </span>
                <span className="text-muted-foreground">
                  {activity.actor?.name ?? "System"}
                </span>
                <span aria-hidden className="text-muted-foreground/50">
                  ·
                </span>
                <span className="text-muted-foreground">
                  {formatDateTime(activity.createdAt)}
                </span>
              </div>
              {statusLine ? (
                <p className="mt-1 text-sm font-medium text-foreground">{statusLine}</p>
              ) : null}
              {activity.body ? (
                <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-foreground/85">
                  {activity.body}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
