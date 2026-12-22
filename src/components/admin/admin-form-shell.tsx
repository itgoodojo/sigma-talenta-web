import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Consistent wrapper for admin create/edit forms. */
export function AdminFormShell({
  title,
  backHref,
  children,
}: {
  title: string;
  backHref: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center gap-3">
        <Link
          href={backHref}
          aria-label="Back"
          className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-brass/50 hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-secondary">
            {title}
          </h1>
          <span aria-hidden className="mt-2 block h-[3px] w-10 bg-brass" />
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(16,42,76,0.04)] sm:p-7">
        {children}
      </div>
    </div>
  );
}
