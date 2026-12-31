import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CatalogueFilters, MobileFilters, SortSelect } from "@/components/catalogue/CatalogueFilters";
import { CatalogueSkeleton } from "@/components/catalogue/CatalogueSkeleton";
import { Pagination } from "@/components/catalogue/Pagination";
import { JsonLd } from "@/components/seo/JsonLd";
import { CatalogueUnavailable } from "@/components/shop/CatalogueUnavailable";
import { ProductGrid } from "@/components/shop/ProductGrid";
import {
  getCategories,
  getCatalogueStats,
  listProducts,
  parseCatalogueParams,
} from "@/lib/catalogue";
import { type CatalogueUrlState, hasActiveFilters } from "@/lib/catalogue-links";
import { categoryBySlug, categoryVisual } from "@/lib/categories";
import { localized } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import { toRayonLinks } from "@/lib/nav";
import { breadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type ParsedParams = ReturnType<typeof parseCatalogueParams>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const params = parseCatalogueParams(await searchParams);
  const { t, lang } = await getServerI18n();
  const categories = await getCategories();
  const category = params.categorySlug ? categoryBySlug(params.categorySlug, categories) : null;

  const categoryLabel = category
    ? localized(category.name, category.name_fr, category.name_ar, lang)
    : null;
  const title = categoryLabel
    ? categoryLabel
    : params.q
      ? t("catalogue.searchResults", { q: params.q })
      : t("nav.catalogue");
  const description = category
    ? localized(
        category.description ?? "",
        category.description_fr,
        category.description_ar,
        lang,
      ) || t("home.rayons.lead")
    : t("catalogue.metaDescription");

  const canonical = category
    ? `/catalogue?category=${categoryVisual(category.id, category.name).slug}`
    : "/catalogue";

  return {
    title,
    description,
    alternates: { canonical },
    // Search result pages stay crawlable but out of the index.
    robots: params.q ? { index: false, follow: true } : undefined,
    openGraph: {
      title: `${title} — SOHOFI BRICO`,
      description,
      url: canonical,
    },
  };
}

type ResultsProps = {
  params: ParsedParams;
  categoryId: number | null;
  categorySlug: string;
};

async function CatalogueResults({ params, categoryId, categorySlug }: ResultsProps) {
  const { t, tp, lang } = await getServerI18n();

  const result = await listProducts({
    q: params.q,
    categoryId,
    stock: params.stock,
    min: params.min,
    max: params.max,
    sort: params.sort,
    page: params.page,
  });

  if (!result.ok && result.total === 0) return <CatalogueUnavailable />;

  const state: CatalogueUrlState = {
    q: params.q,
    category: categorySlug,
    stock: params.stock,
    sort: params.sort,
    min: params.min === null ? "" : String(params.min),
    max: params.max === null ? "" : String(params.max),
    page: result.page,
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <p className="tabular text-sm font-semibold text-foreground">
          {tp("catalogue.count", result.total)}
        </p>
        {state.q && (
          <span className="max-w-full truncate rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
            {t("catalogue.resultsFor")} « {state.q} »
          </span>
        )}
        <div className="ms-auto">
          <SortSelect state={state} />
        </div>
      </div>

      {result.products.length === 0 ? (
        <div className="paper-card mt-6 flex flex-col items-center gap-4 rounded-2xl px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
            <SearchX className="size-6" />
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-tight">{t("catalogue.empty.title")}</h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
              {t("catalogue.empty.text")}
            </p>
          </div>
          {hasActiveFilters(state) ? (
            <Link
              href="/catalogue"
              className="rounded-lg border border-border px-4 py-2 text-sm font-semibold transition-colors hover:bg-secondary"
            >
              {t("catalogue.empty.reset")}
            </Link>
          ) : (
            <Link
              href="/"
              className="rounded-lg border border-border px-4 py-2 text-sm font-semibold transition-colors hover:bg-secondary"
            >
              {t("common.backHome")}
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-5">
          <ProductGrid products={result.products} eager />
          <Pagination state={state} page={result.page} totalPages={result.totalPages} />
        </div>
      )}
    </>
  );
}

export default async function CataloguePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { t, lang } = await getServerI18n();
  const params = parseCatalogueParams(sp);
  const [categories, stats] = await Promise.all([getCategories(), getCatalogueStats()]);

  const activeCategory = params.categorySlug
    ? categoryBySlug(params.categorySlug, categories)
    : null;
  const rayons = toRayonLinks(categories);
  const activeSlug = activeCategory
    ? (categoryVisual(activeCategory.id, activeCategory.name).slug ?? "")
    : "";

  const visual = activeCategory ? categoryVisual(activeCategory.id, activeCategory.name) : null;
  const VisualIcon = visual?.icon ?? null;
  const categoryLabel = activeCategory
    ? localized(activeCategory.name, activeCategory.name_fr, activeCategory.name_ar, lang)
    : null;
  const title = categoryLabel ?? t("catalogue.title");
  const lead = activeCategory
    ? localized(
        activeCategory.description ?? "",
        activeCategory.description_fr,
        activeCategory.description_ar,
        lang,
      )
    : t("catalogue.lead.countOnServer");

  const filterState: CatalogueUrlState = {
    q: params.q,
    category: activeSlug,
    stock: params.stock,
    sort: params.sort,
    min: params.min === null ? "" : String(params.min),
    max: params.max === null ? "" : String(params.max),
    page: params.page,
  };
  const filtersProps = { rayons, state: filterState, totalCount: stats.total };

  const breadcrumbs = [
    { name: t("nav.home"), path: "/" },
    {
      name: categoryLabel ?? t("nav.catalogue"),
      path: activeSlug ? `/catalogue?category=${activeSlug}` : "/catalogue",
    },
  ];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />

      {/* ------------------------------------------------------------- head -- */}
      <section className="border-b border-border bg-paper">
        <div className="container-shop py-8 md:py-10">
          <nav className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link href="/" className="transition-colors hover:text-brand">
              {t("nav.home")}
            </Link>
            <span className="opacity-40">/</span>
            <Link
              href="/catalogue"
              className={activeCategory ? "transition-colors hover:text-brand" : "text-foreground"}
            >
              {t("nav.catalogue")}
            </Link>
            {activeCategory && (
              <>
                <span className="opacity-40">/</span>
                <span className="font-medium text-foreground">{categoryLabel}</span>
              </>
            )}
          </nav>

          <div className="mt-5 flex items-start gap-4">
            {visual && VisualIcon && (
              <span
                className="rayon-tint rayon-icon hidden size-14 shrink-0 items-center justify-center rounded-2xl sm:flex"
                style={{ ["--rayon" as string]: visual.color }}
              >
                <VisualIcon className="size-7" strokeWidth={1.5} />
              </span>
            )}
            <div>
              <p className="kicker flex items-center gap-2 text-brand">
                <span className="h-px w-5 bg-brand" />
                {activeCategory ? t("catalogue.forRayon") : t("catalogue.kicker")}
              </p>
              <h1 className="mt-2.5 font-display text-[2.25rem] leading-[1.02] tracking-[-0.01em] text-navy sm:text-[3rem] dark:text-foreground">
                {title}
              </h1>
              {lead && (
                <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {lead}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- results -- */}
      <section className="container-shop pt-7 md:pt-9">
        <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
          <aside className="hidden lg:block">
            <div className="paper-card sticky top-24 rounded-2xl p-5">
              <CatalogueFilters {...filtersProps} />
            </div>
          </aside>

          <div>
            <div className="mb-3 flex items-center gap-3 lg:hidden">
              <MobileFilters {...filtersProps} />
            </div>
            <Suspense fallback={<CatalogueSkeleton />}>
              <CatalogueResults
                params={params}
                categoryId={activeCategory?.id ?? null}
                categorySlug={activeSlug}
              />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
