import Link from "next/link";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const controlClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1.5 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <p className="text-xs leading-5 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 border-t border-border/70 pt-6 first:border-t-0 first:pt-0">
      <div>
        <h2 className="font-heading text-base font-semibold text-secondary">
          {title}
        </h2>
        {description ? (
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function FormGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>;
}

export function FormError({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
    >
      {message}
    </p>
  );
}

export function FormActions({
  cancelHref,
  pending,
  submitLabel = "Save",
  submitDisabled = false,
}: {
  cancelHref: string;
  pending: boolean;
  submitLabel?: string;
  submitDisabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-border/70 pt-5">
      <Button
        type="submit"
        disabled={pending || submitDisabled}
        className="h-10 rounded-full px-6 text-sm font-semibold"
      >
        {pending ? "Saving…" : submitLabel}
      </Button>
      <Button
        asChild
        variant="outline"
        className="h-10 rounded-full px-5"
      >
        <Link href={cancelHref}>Cancel</Link>
      </Button>
    </div>
  );
}

export function NativeSelect({
  className,
  children,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <select className={cn(controlClass, "pr-8", className)} {...props}>
      {children}
    </select>
  );
}

export function CheckboxField({
  label,
  ...props
}: React.ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex items-center gap-2.5 text-sm">
      <input
        type="checkbox"
        className="size-4 rounded border-input accent-primary"
        {...props}
      />
      {label}
    </label>
  );
}
