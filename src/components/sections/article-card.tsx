import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Newspaper } from "lucide-react";
import type { Dictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import {
  articleBrand,
  articleHref,
  formatArticleDate,
  localizeArticle,
} from "@/lib/articles";
import { chapterLogo } from "@/lib/chapters";
import { mediaUrl } from "@/lib/media";
import { BRAND_DOTS } from "@/lib/product-brand";
import type { Article } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ArticleCard({
  article,
  locale,
  dict,
}: {
  article: Article;
  locale: Locale;
  dict: Dictionary;
}) {
  const brand = articleBrand(article);
  const copy = localizeArticle(article, locale);
  const date = formatArticleDate(article.publishedAt, locale);
  const href = articleHref(locale, article);
  const logo = brand.slug ? chapterLogo(brand.slug) : null;
  const brandHref = brand.slug ? localePath(locale, `/${brand.slug}`) : null;

  return (
    <article className="group card-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-group-blue/40">
      <Link
        href={href}
        aria-label={copy.title}
        className="relative block aspect-video overflow-hidden bg-paper"
      >
        {article.coverImage ? (
          <Image
            src={mediaUrl(article.coverImage)}
            alt=""
            width={640}
            height={360}
            unoptimized
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-paper">
            {logo ? (
              <>
                <Image
                  src={logo.emblem.src}
                  alt=""
                  width={logo.emblem.width}
                  height={logo.emblem.height}
                  className="h-16 w-auto opacity-30 dark:hidden"
                />
                <Image
                  src={logo.emblem.darkSrc}
                  alt=""
                  width={logo.emblem.width}
                  height={logo.emblem.height}
                  className="hidden h-16 w-auto opacity-40 dark:block"
                />
              </>
            ) : (
              <Newspaper aria-hidden className="size-8 text-muted-foreground/50" />
            )}
          </span>
        )}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/90 px-2.5 py-1 text-[11px] font-medium text-foreground/80 backdrop-blur">
          <span
            aria-hidden
            className={cn("size-1.5 rounded-full", BRAND_DOTS[brand.code] ?? "bg-brand")}
          />
          {brand.name}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {date ? (
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
            {date}
          </p>
        ) : null}
        <h3 className="mt-2 font-heading text-lg font-semibold leading-snug tracking-[-0.01em] text-ink">
          <Link href={href} className="transition-colors group-hover:text-brand-deep">
            {copy.title}
          </Link>
        </h3>
        {copy.excerpt ? (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-foreground/75">
            {copy.excerpt}
          </p>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deep transition-colors hover:text-brand"
          >
            {dict.blog.readArticle}
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
          {brandHref ? (
            <Link
              href={brandHref}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-brand-deep"
            >
              {brand.name}
              <ArrowUpRight aria-hidden className="size-3.5" />
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
