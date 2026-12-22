import Link from "next/link";
import { Button } from "@/components/ui/button";

export function SimplePagination({
  page,
  totalPages,
  total,
  basePath,
  params,
}: {
  page: number;
  totalPages: number;
  total?: number | null;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const href = (target: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value) query.set(key, value);
    }
    query.set("page", String(target));
    return `${basePath}?${query.toString()}`;
  };

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <span>
        {total != null ? `${total} total` : `Page ${page} of ${totalPages}`}
      </span>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Button asChild variant="outline" size="sm" className="h-8 rounded-full px-3.5">
            <Link href={href(page - 1)}>Previous</Link>
          </Button>
        ) : null}
        <span className="px-1 text-xs">
          Page {page} of {totalPages}
        </span>
        {page < totalPages ? (
          <Button asChild variant="outline" size="sm" className="h-8 rounded-full px-3.5">
            <Link href={href(page + 1)}>Next</Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
