"use client";

import { ArrowUpDown, Check, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SORT_KEYS, type SortKey, type StockFilter } from "@/lib/catalogue-shared";
import {
  activeFilterCount,
  catalogueHref,
  type CatalogueUrlState,
} from "@/lib/catalogue-links";
import { categoryVisual } from "@/lib/categories";
import { localized } from "@/lib/i18n";
import type { RayonLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

const STOCK_OPTIONS: StockFilter[] = ["all", "in", "low", "out"];

type FiltersProps = {
  rayons: RayonLink[];
  state: CatalogueUrlState;
  totalCount: number;
};

export function CatalogueFilters({ rayons, state, totalCount }: FiltersProps) {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const [q, setQ] = useState(state.q);
  const [min, setMin] = useState(state.min);
  const [max, setMax] = useState(state.max);

  useEffect(() => {
    setQ(state.q);
    setMin(state.min);
    setMax(state.max);
  }, [state.q, state.min, state.max]);

  const go = (patch: Partial<CatalogueUrlState>) =>
    router.push(catalogueHref(state, { page: 1, ...patch }), { scroll: false });

  const active = activeFilterCount(state) > 0;

  const optionClass = (selected: boolean) =>
    cn(
      "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-sm transition-colors",
      selected
        ? "bg-accent font-semibold text-brand"
        : "text-foreground hover:bg-secondary",
    );

  return (
    <div className="flex flex-col gap-7">
      {/* search */}
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          go({ q });
        }}
      >
        <label htmlFor="catalogue-search" className="kicker text-muted-foreground">
          {t("catalogue.searchLabel")}
        </label>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="catalogue-search"
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder={t("catalogue.searchPlaceholder")}
            className="h-10 w-full rounded-xl border border-border bg-card pe-9 ps-9 text-sm focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
          />
          {q !== "" && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                go({ q: "" });
              }}
              aria-label={t("catalogue.reset")}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </form>

      {/* rayons */}
      <div>
        <p className="kicker text-muted-foreground">{t("catalogue.rayons")}</p>
        <div className="mt-2 flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => go({ category: "" })}
            className={optionClass(!state.category)}
          >
            <span>{t("catalogue.allRayons")}</span>
            <span className="tabular text-xs text-muted-foreground">{totalCount}</span>
          </button>
          {rayons.map((rayon) => {
            const Icon = categoryVisual(rayon.id, rayon.name).icon;
            return (
              <button
                key={rayon.id}
                type="button"
                onClick={() => go({ category: rayon.slug })}
                style={{ ["--rayon" as string]: rayon.color }}
                className={cn(optionClass(state.category === rayon.slug), "justify-start")}
              >
                <span className="rayon-icon">
                  <Icon className="size-4" />
                </span>
                <span className="flex-1">
                  {localized(rayon.name, rayon.name_fr, rayon.name_ar, lang)}
                </span>
                <span className="tabular text-xs text-muted-foreground">{rayon.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* availability */}
      <div>
        <p className="kicker text-muted-foreground">{t("catalogue.availability")}</p>
        <div className="mt-2 flex flex-col gap-0.5">
          {STOCK_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => go({ stock: option })}
              className={cn(optionClass(state.stock === option), "justify-start")}
            >
              {option !== "all" && (
                <span
                  className={cn(
                    "size-2 rounded-full",
                    option === "in" ? "bg-gain" : option === "low" ? "bg-due" : "bg-loss",
                  )}
                />
              )}
              {t(`catalogue.stock.${option}` as "catalogue.stock.all")}
            </button>
          ))}
        </div>
      </div>

      {/* price */}
      <div>
        <p className="kicker text-muted-foreground">{t("catalogue.price")}</p>
        <form
          className="mt-2 flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            go({ min, max });
          }}
        >
          <label className="flex-1">
            <span className="text-[0.6875rem] text-muted-foreground">{t("catalogue.priceMin")}</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={100000}
              value={min}
              onChange={(event) => setMin(event.target.value)}
              placeholder="0"
              className="tabular mt-1 h-10 w-full rounded-xl border border-border bg-card px-3 text-sm focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
            />
          </label>
          <label className="flex-1">
            <span className="text-[0.6875rem] text-muted-foreground">{t("catalogue.priceMax")}</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={100000}
              value={max}
              onChange={(event) => setMax(event.target.value)}
              placeholder="…"
              className="tabular mt-1 h-10 w-full rounded-xl border border-border bg-card px-3 text-sm focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
            />
          </label>
          <Button type="submit" variant="outline" size="icon" aria-label={t("catalogue.apply")} title={t("catalogue.apply")}>
            <Check />
          </Button>
        </form>
        <p className="mt-2 text-[0.6875rem] leading-relaxed text-muted-foreground">
          {t("catalogue.priceHint")}
        </p>
      </div>

      {active && (
        <button
          type="button"
          onClick={() => router.push("/catalogue", { scroll: false })}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
        >
          <RotateCcw className="size-3.5" />
          {t("catalogue.reset")}
        </button>
      )}
    </div>
  );
}

export function SortSelect({ state }: { state: CatalogueUrlState }) {
  const router = useRouter();
  const { t } = useLanguage();

  return (
    <div className="relative inline-flex shrink-0 items-center">
      <select
        value={state.sort}
        aria-label={t("catalogue.sort")}
        onChange={(event) =>
          router.push(
            catalogueHref(state, { sort: event.target.value as SortKey, page: 1 }),
            { scroll: false },
          )
        }
        className="h-10 appearance-none rounded-xl border border-border bg-card pe-9 ps-3 text-sm font-medium text-foreground focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
      >
        {SORT_KEYS.map((key) => (
          <option key={key} value={key}>
            {t(`catalogue.sort.${key}` as "catalogue.sort.pertinence")}
          </option>
        ))}
      </select>
      <ArrowUpDown className="pointer-events-none absolute end-3 size-3.5 text-muted-foreground" />
    </div>
  );
}

export function MobileFilters({ rayons, state, totalCount }: FiltersProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const count = activeFilterCount(state);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="lg:hidden">
          <SlidersHorizontal />
          {t("catalogue.filters")}
          {count > 0 && (
            <span className="tabular ms-1 rounded-full bg-brand px-1.5 py-0.5 text-[0.625rem] font-bold text-white">
              {count}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="flex max-h-[88dvh] flex-col gap-0 rounded-t-3xl border-0 bg-card p-0"
      >
        <SheetHeader className="border-b border-border px-5 py-4 text-start">
          <SheetTitle className="text-base font-extrabold tracking-tight">
            {t("catalogue.filters")}
          </SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <CatalogueFilters rayons={rayons} state={state} totalCount={totalCount} />
        </div>
        <div className="border-t border-border px-5 py-4">
          <Button variant="brand" size="lg" className="w-full" onClick={() => setOpen(false)}>
            {t("catalogue.apply")}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
