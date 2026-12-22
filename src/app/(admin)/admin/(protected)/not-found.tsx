import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NotFoundView } from "@/components/not-found-view";

export default function AdminNotFound() {
  return (
    <div className="mx-auto max-w-3xl">
      <NotFoundView />
      <p className="-mt-6 pb-8 text-center">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-deep transition-colors hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back to dashboard
        </Link>
      </p>
    </div>
  );
}
