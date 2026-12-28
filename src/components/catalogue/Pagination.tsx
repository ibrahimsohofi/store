import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { catalogueHref, type CatalogueUrlState } from "@/lib/catalogue-links";
import { getServerI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

function pageItems(page: number, totalPages: number): (number | "gap")[] {
  const wanted = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const pages = [...wanted].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const items: (number | "gap")[] = [];
  pages.forEach((p, index) => {
    if (index > 0 && p - pages[index - 1] > 1) items.push("gap");
    items.push(p);
  });
  return items;
}

export async function Pagination({
  state,
  page,
  totalPages,
}: {
  state: CatalogueUrlState;
  page: number;
  totalPages: number;
}) {
  const { t } = await getServerI18n();
  if (totalPages <= 1) return null;
  const items = pageItems(page, totalPages);
  const base =
    "flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-semibold transition-colors";
  const idle = "border border-border bg-card text-foreground hover:border-brand/50 hover:bg-secondary";
  const muted = "border border-border/50 text-muted-foreground/40";

  return (
    <nav
      className="mt-10 flex flex-wrap items-center justify-center gap-1.5"
      aria-label={t("catalogue.page.info", { page, total: totalPages })}
    >
      {page > 1 ? (
        <Link
          href={catalogueHref(state, { page: page - 1 })}
          aria-label={t("catalogue.page.prev")}
          className={cn(base, idle)}
        >
          <ChevronLeft className="size-4 rtl:rotate-180" />
        </Link>
      ) : (
        <span className={cn(base, muted)}>
          <ChevronLeft className="size-4 rtl:rotate-180" />
        </span>
      )}

      {items.map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} className="px-1 text-muted-foreground">
            …
          </span>
        ) : item === page ? (
          <span
            key={item}
            aria-current="page"
            className={cn(base, "tabular bg-navy text-white dark:bg-brand dark:text-primary-foreground")}
          >
            {item}
          </span>
        ) : (
          <Link key={item} href={catalogueHref(state, { page: item })} className={cn(base, idle, "tabular")}>
            {item}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link
          href={catalogueHref(state, { page: page + 1 })}
          aria-label={t("catalogue.page.next")}
          className={cn(base, idle)}
        >
          <ChevronRight className="size-4 rtl:rotate-180" />
        </Link>
      ) : (
        <span className={cn(base, muted)}>
          <ChevronRight className="size-4 rtl:rotate-180" />
        </span>
      )}
    </nav>
  );
}
