import type { SortKey, StockFilter } from "@/lib/catalogue-shared";

/** Serializable catalogue URL state shared by the page and the filter components. */
export type CatalogueUrlState = {
  q: string;
  category: string;
  stock: StockFilter;
  sort: SortKey;
  min: string;
  max: string;
  page: number;
};

export function catalogueHref(
  state: CatalogueUrlState,
  patch: Partial<CatalogueUrlState> = {},
): string {
  const next = { ...state, ...patch };
  const params = new URLSearchParams();
  if (next.q.trim()) params.set("q", next.q.trim());
  if (next.category) params.set("category", next.category);
  if (next.stock && next.stock !== "all") params.set("stock", next.stock);
  if (next.sort && next.sort !== "pertinence") params.set("sort", next.sort);
  if (next.min.trim() !== "") params.set("min", next.min.trim());
  if (next.max.trim() !== "") params.set("max", next.max.trim());
  if (next.page > 1) params.set("page", String(next.page));
  const query = params.toString();
  return query ? `/catalogue?${query}` : "/catalogue";
}

export function activeFilterCount(state: CatalogueUrlState): number {
  let count = 0;
  if (state.q.trim()) count += 1;
  if (state.category) count += 1;
  if (state.stock !== "all") count += 1;
  if (state.min.trim() !== "" || state.max.trim() !== "") count += 1;
  return count;
}

export const hasActiveFilters = (state: CatalogueUrlState): boolean => activeFilterCount(state) > 0;
