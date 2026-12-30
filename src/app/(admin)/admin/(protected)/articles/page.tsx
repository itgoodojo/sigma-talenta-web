import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import { apiFetchList } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { formatDateTime } from "@/lib/admin";
import { isScheduledArticle } from "@/lib/articles";
import { mediaUrl } from "@/lib/media";
import { BRAND_DOTS, brandLabel } from "@/lib/product-brand";
import type { Article, ProductRef } from "@/lib/types";
import { deleteArticle } from "@/actions/articles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DeleteButton } from "@/components/admin/delete-button";
import { StatusBadge } from "@/components/admin/status-badge";
import { NativeSelect } from "@/components/admin/form-controls";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Articles",
};

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{
    saved?: string;
    deleted?: string;
    brand?: string;
    status?: string;
    q?: string;
  }>;
}) {
  const sp = await searchParams;
  const session = await getSession();
  const isSuperAdmin = session?.role === "SUPER_ADMIN";

  const { items: products } = isSuperAdmin
    ? await apiFetchList<ProductRef>("/admin/products?limit=50")
    : { items: [] as ProductRef[] };

  const query = new URLSearchParams({ limit: "50" });
  if (sp.q) query.set("search", sp.q);
  if (sp.status) query.set("status", sp.status);
  if (isSuperAdmin) {
    if (sp.brand) query.set("productId", sp.brand);
    else query.set("all", "true");
  }
  const { items: articles } = await apiFetchList<Article>(`/admin/articles?${query.toString()}`);

  const hasFilters = Boolean(sp.q || sp.status || (isSuperAdmin && sp.brand));
  const newBtn = (
    <Button asChild size="sm" className="h-9 rounded-full px-4">
      <Link href="/admin/articles/new">New article</Link>
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="Articles"
        description="Blog articles shown on sigma-talenta.com. Each article belongs to a brand; the group blog shows published articles from every brand."
        action={newBtn}
      />

      {sp.saved === "1" ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Saved. The public site has been revalidated.
        </p>
      ) : null}
      {sp.deleted === "1" ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground"
        >
          Article deleted.
        </p>
      ) : null}

      {isSuperAdmin && products.length > 0 ? (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Link
            href="/admin/articles"
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              !sp.brand
                ? "border-brand bg-brand text-primary-foreground"
                : "border-border text-foreground/75 hover:border-brand/50 hover:text-foreground",
            )}
          >
            All brands
          </Link>
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/admin/articles?brand=${product.id}`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                sp.brand === product.id
                  ? "border-brand bg-brand text-primary-foreground"
                  : "border-border text-foreground/75 hover:border-brand/50 hover:text-foreground",
              )}
            >
              <span
                aria-hidden
                className={cn("size-1.5 rounded-full", BRAND_DOTS[product.code] ?? "bg-brand")}
              />
              {brandLabel(product)}
            </Link>
          ))}
        </div>
      ) : null}

      <form method="get" className="mt-4 flex flex-wrap items-end gap-2">
        {isSuperAdmin && sp.brand ? (
          <input type="hidden" name="brand" value={sp.brand} />
        ) : null}
        <Input
          name="q"
          defaultValue={sp.q}
          placeholder="Search title or slug"
          aria-label="Search articles"
          className="h-9 w-full max-w-xs rounded-lg"
        />
        <NativeSelect
          name="status"
          defaultValue={sp.status ?? ""}
          aria-label="Filter by status"
          className="h-9 w-auto"
        >
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </NativeSelect>
        <Button type="submit" variant="outline" size="sm" className="h-9 rounded-full px-4">
          Filter
        </Button>
        {hasFilters ? (
          <Button asChild variant="ghost" size="sm" className="h-9 rounded-full px-3">
            <Link href="/admin/articles">Reset</Link>
          </Button>
        ) : null}
      </form>

      {articles.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title={hasFilters ? "No articles match these filters" : "No articles yet"}
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "Write the first article — published articles appear on the public blog right away."
            }
            action={newBtn}
          />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,51,44,0.04)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Article</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Published</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {articles.map((article) => (
                <TableRow key={article.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                        {article.coverImage ? (
                          <Image
                            src={mediaUrl(article.coverImage)}
                            alt=""
                            width={192}
                            height={108}
                            unoptimized
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Newspaper aria-hidden className="size-5 text-muted-foreground/60" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/articles/${article.id}`}
                            className="block max-w-[12rem] truncate font-medium transition-colors hover:text-primary"
                          >
                            {article.title}
                          </Link>
                          <span
                            title={
                              article.titleId
                                ? "English and Bahasa Indonesia are filled"
                                : "English only — Indonesian falls back to English"
                            }
                            className={cn(
                              "inline-flex h-4 shrink-0 items-center rounded-full px-1.5 text-[9px] font-semibold uppercase tracking-wide ring-1 ring-inset",
                              article.titleId
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-emerald-600/20"
                                : "bg-muted text-muted-foreground ring-border",
                            )}
                          >
                            {article.titleId ? "EN·ID" : "EN"}
                          </span>
                        </div>
                        <span className="block truncate font-mono text-xs text-muted-foreground">
                          /{article.slug}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {article.product ? (
                      <span className="inline-flex items-center gap-1.5 text-sm text-foreground/75">
                        <span
                          aria-hidden
                          className={cn(
                            "size-1.5 rounded-full",
                            BRAND_DOTS[article.product.code] ?? "bg-brand",
                          )}
                        />
                        {brandLabel(article.product)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={article.status} />
                      {isScheduledArticle(article) ? (
                        <span
                          title="Scheduled — hidden from the public blog until the publish time"
                          className="inline-flex items-center rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-700 ring-1 ring-inset ring-indigo-600/20 dark:text-indigo-300"
                        >
                          Scheduled
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDateTime(article.publishedAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full px-3.5"
                      >
                        <Link href={`/admin/articles/${article.id}`}>Edit</Link>
                      </Button>
                      <DeleteButton
                        action={deleteArticle.bind(null, article.id)}
                        itemName={article.title}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
