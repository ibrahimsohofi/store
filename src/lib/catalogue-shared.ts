/** Catalogue constants shared by server queries and client filter components. */
export type SortKey = "pertinence" | "price_asc" | "price_desc" | "name_asc" | "name_desc" | "newest";
export type StockFilter = "all" | "in" | "low" | "out";

export const SORT_KEYS: SortKey[] = [
  "pertinence",
  "price_asc",
  "price_desc",
  "name_asc",
  "name_desc",
  "newest",
];

export const STOCK_FILTERS: StockFilter[] = ["all", "in", "low", "out"];

export const PER_PAGE = 24;
