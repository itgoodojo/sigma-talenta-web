"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { checkPasswordRules } from "@/lib/password";
import { cn } from "@/lib/utils";

/** Live password policy checklist (updates as the user types). */
export function PasswordRequirements({ value }: { value: string }) {
  const rules = checkPasswordRules(value);

  return (
    <div className="rounded-xl border border-border bg-muted/30 px-3.5 py-3">
      <p className="text-xs font-semibold text-foreground">Password requirements</p>
      <ul className="mt-2 space-y-1.5">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={cn(
              "flex items-center gap-2 text-xs transition-colors",
              rule.met ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground",
            )}
          >
            {rule.met ? (
              <CheckCircle2 aria-hidden className="size-3.5 shrink-0" />
            ) : (
              <Circle aria-hidden className="size-3.5 shrink-0" />
            )}
            <span>{rule.label}</span>
            <span className="sr-only">{rule.met ? "— met" : "— not met yet"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
