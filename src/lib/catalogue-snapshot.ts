/**
 * Read-only catalogue served from the bundled snapshot (`src/data/catalogue-snapshot.json`).
 *
 * Used as a fallback when the shop's MySQL catalogue is not reachable, so that the deployed site
 * keeps browsing, searching, product pages and the sitemap. It mirrors the SQL behaviour of
 * `src/lib/catalogue.ts` (same filters, stock rules, sort orders and pagination) — the SQL version
 * stays the source of truth whenever the database answers. Refresh the snapshot with
 * `bun scripts/build-catalogue-snapshot.mjs`.
 */
import snapshotJson from "@/data/catalogue-snapshot.json";
import { PER_PAGE, type SortKey } from "@/lib/catalogue-shared";
import { PRICE_ON_REQUEST_MAX } from "@/lib/format";
import type {
  Category,
  CatalogueQuery,
  CatalogueResult,
  ProductCardData,
  ProductDetailData,
  SuggestionResult,
} from "@/lib/catalogue";

type RawProduct = {
  id: number;
  name: string;
  name_fr?: string;
  name_ar?: string;
  category_id?: number;
  selling_price?: number | string;
  remaining_stock?: number;
  min_stock_level?: number;
  unit?: string;
  brand?: string;
  sku?: string;
  barcode?: string;
  description?: string;
  description_fr?: string;
  description_ar?: string;
  tags?: string;
  warranty_months?: number;
  weight?: number;
  dimensions?: string;
  image_url?: string;
  created_at?: string;
  updated_at?: string;
};

type RawCategory = {
  id: number;
  name: string;
  name_fr?: string;
  name_ar?: string;
  description?: string;
  description_fr?: string;
  description_ar?: string;
};

type Snapshot = { generated_at: string; categories: RawCategory[]; products: RawProduct[] };

const snapshot = snapshotJson as unknown as Snapshot;

const num = (value: unknown, fallback = 0): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};
/** Mirrors `asString` in catalogue.ts: only null / undefined become null (empty strings stay ""). */
const str = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

/* ---------------------------------------------------------------- indexes -- */

const categoryById = new Map<number, RawCategory>();
for (const category of snapshot.categories) categoryById.set(num(category.id), category);

const cards: ProductCardData[] = [];
const details = new Map<number, ProductDetailData>();
const searchIndex = new Map<number, string>();
const updatedAt = new Map<number, string>();

for (const product of snapshot.products) {
  const id = num(product.id);
  const category = product.category_id === undefined ? undefined : categoryById.get(num(product.category_id));
  const card: ProductCardData = {
    id,
    name: String(product.name ?? ""),
    name_fr: str(product.name_fr),
    name_ar: str(product.name_ar),
    category_id: product.category_id === undefined ? null : num(product.category_id),
    category_name: str(category?.name),
    category_name_fr: str(category?.name_fr),
    category_name_ar: str(category?.name_ar),
    selling_price: num(product.selling_price),
    remaining_stock: num(product.remaining_stock),
    min_stock_level: num(product.min_stock_level, 10),
    unit: str(product.unit) ?? "piece",
    brand: str(product.brand),
    sku: str(product.sku),
    barcode: str(product.barcode),
    created_at: str(product.created_at) ?? new Date(0).toISOString(),
  };
  cards.push(card);
  details.set(id, {
    ...card,
    description: str(product.description),
    description_fr: str(product.description_fr),
    description_ar: str(product.description_ar),
    tags: str(product.tags),
    warranty_months: product.warranty_months === undefined ? null : num(product.warranty_months),
    weight: product.weight === undefined ? null : num(product.weight),
    dimensions: str(product.dimensions),
    image_url: str(product.image_url),
    category_description: str(category?.description),
    category_description_fr: str(category?.description_fr),
    category_description_ar: str(category?.description_ar),
  });
  searchIndex.set(
    id,
    [
      card.name,
      card.name_fr,
      card.name_ar,
      card.sku,
      card.barcode,
      card.brand,
      card.category_name,
      card.category_name_fr,
      card.category_name_ar,
    ]
      .filter(Boolean)
      .join("\n")
      .toLowerCase(),
  );
  updatedAt.set(id, str(product.updated_at) ?? card.created_at);
}

/** Products sorted by name, the tie-breaker every SQL ORDER BY uses. */
const byName = (a: ProductCardData, b: ProductCardData): number => {
  const left = a.name.toLowerCase();
  const right = b.name.toLowerCase();
  return left < right ? -1 : left > right ? 1 : a.id - b.id;
};

const SORTERS: Record<SortKey, (a: ProductCardData, b: ProductCardData) => number> = {
  pertinence: (a, b) =>
    Number(b.remaining_stock > 0) - Number(a.remaining_stock > 0) ||
    Number(b.selling_price > 1) - Number(a.selling_price > 1) ||
    byName(a, b),
  price_asc: (a, b) =>
    Number(a.selling_price <= 1) - Number(b.selling_price <= 1) ||
    a.selling_price - b.selling_price ||
    byName(a, b),
  price_desc: (a, b) =>
    Number(a.selling_price <= 1) - Number(b.selling_price <= 1) ||
    b.selling_price - a.selling_price ||
    byName(a, b),
  name_asc: byName,
  name_desc: (a, b) => {
    const left = a.name.toLowerCase();
    const right = b.name.toLowerCase();
    return left > right ? -1 : left < right ? 1 : a.id - b.id;
  },
  newest: (a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id,
};

/* ---------------------------------------------------------------- queries -- */

export function snapshotCategories(): Category[] {
  const out: Category[] = snapshot.categories.map((category) => ({
    id: num(category.id),
    name: String(category.name ?? ""),
    name_fr: str(category.name_fr),
    name_ar: str(category.name_ar),
    description: str(category.description),
    description_fr: str(category.description_fr),
    description_ar: str(category.description_ar),
    product_count: 0,
    in_stock_count: 0,
  }));
  const byId = new Map(out.map((category) => [category.id, category]));
  for (const card of cards) {
    const category = card.category_id === null ? undefined : byId.get(card.category_id);
    if (!category) continue;
    category.product_count += 1;
    if (card.remaining_stock > 0) category.in_stock_count += 1;
  }
  return out.sort((a, b) => b.product_count - a.product_count || (a.name < b.name ? -1 : 1));
}

function matchingProducts(query: Partial<CatalogueQuery>): ProductCardData[] {
  const words = (query.q ?? "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 5);
  const hasPriceFilter = query.min !== null && query.min !== undefined;
  const hasMaxFilter = query.max !== null && query.max !== undefined;

  return cards.filter((card) => {
    if (query.categoryId && card.category_id !== query.categoryId) return false;

    switch (query.stock) {
      case "in":
        if (!(card.remaining_stock > 0)) return false;
        break;
      case "low":
        if (!(card.remaining_stock > 0 && card.remaining_stock <= card.min_stock_level)) return false;
        break;
      case "out":
        if (!(card.remaining_stock <= 0)) return false;
        break;
      default:
        break;
    }

    if (hasPriceFilter || hasMaxFilter) {
      if (!(card.selling_price > PRICE_ON_REQUEST_MAX)) return false;
      if (hasPriceFilter && card.selling_price < (query.min as number)) return false;
      if (hasMaxFilter && card.selling_price > (query.max as number)) return false;
    }

    if (words.length > 0) {
      const haystack = searchIndex.get(card.id) ?? "";
      for (const word of words) {
        const hitsId = /^\d+$/.test(word) && card.id === Number(word);
        if (!hitsId && !haystack.includes(word)) return false;
      }
    }
    return true;
  });
}

export function snapshotListProducts(query: CatalogueQuery): CatalogueResult {
  const safePage = Math.max(1, Number.isFinite(query.page) ? Math.trunc(query.page) : 1);
  const matches = matchingProducts(query).sort(SORTERS[query.sort] ?? SORTERS.pertinence);
  const total = matches.length;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(safePage, totalPages);
  const start = (page - 1) * PER_PAGE;
  return {
    products: matches.slice(start, start + PER_PAGE),
    total,
    page,
    totalPages,
    ok: true,
  };
}

export function snapshotPriceBounds(): { min: number; max: number } {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const card of cards) {
    if (!(card.selling_price > PRICE_ON_REQUEST_MAX)) continue;
    if (card.selling_price < min) min = card.selling_price;
    if (card.selling_price > max) max = card.selling_price;
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { min: 0, max: 1000 };
  return { min: Math.floor(min), max: Math.ceil(max) };
}

export function snapshotProduct(id: number): ProductDetailData | null {
  return details.get(id) ?? null;
}

export function snapshotRelated(product: ProductDetailData, limit = 8): ProductCardData[] {
  if (!product.category_id) return [];
  const distance = (card: ProductCardData) => Math.abs(card.selling_price - product.selling_price);
  const available = cards.filter((card) => card.remaining_stock > 0 && card.id !== product.id);

  const related = available
    .filter((card) => card.category_id === product.category_id)
    .sort((a, b) => distance(a) - distance(b) || byName(a, b))
    .slice(0, limit);
  if (related.length >= Math.min(limit, 4)) return related;

  const chosen = new Set(related.map((card) => card.id));
  const extra = available
    .filter((card) => !chosen.has(card.id))
    .sort((a, b) => distance(a) - distance(b) || byName(a, b))
    .slice(0, limit - related.length);
  return [...related, ...extra];
}

export function snapshotSuggestions(query: string, limit = 6): SuggestionResult {
  const q = query.trim().slice(0, 60);
  if (q.length < 2) return { results: [], total: 0 };
  const cap = Math.min(Math.max(limit, 1), 10);
  const matches = matchingProducts({ q }).sort(SORTERS.pertinence);
  return { results: matches.slice(0, cap), total: matches.length };
}

export function snapshotStats(): { total: number; available: number; out: number } {
  let available = 0;
  for (const card of cards) if (card.remaining_stock > 0) available += 1;
  return { total: cards.length, available, out: cards.length - available };
}

export function snapshotArrivals(limit = 8): ProductCardData[] {
  return cards
    .filter((card) => card.remaining_stock > 0 && card.selling_price > PRICE_ON_REQUEST_MAX)
    .sort(SORTERS.newest)
    .slice(0, limit);
}

export function snapshotBudgetPicks(limit = 8): ProductCardData[] {
  return cards
    .filter(
      (card) =>
        card.remaining_stock > 0 &&
        card.selling_price > PRICE_ON_REQUEST_MAX &&
        card.selling_price <= 50,
    )
    .sort((a, b) => a.selling_price - b.selling_price || a.id - b.id)
    .slice(0, limit);
}

export function snapshotHeroPicks(): ProductCardData[] {
  const keywords = ["marteau", "peinture", "robinet", "ampoule", "perceuse", "rallonge"];
  const picks: ProductCardData[] = [];
  for (const keyword of keywords) {
    if (picks.length >= 3) break;
    const candidate = cards
      .filter(
        (card) =>
          card.remaining_stock > 0 &&
          card.selling_price > PRICE_ON_REQUEST_MAX &&
          card.name.toLowerCase().includes(keyword),
      )
      .sort((a, b) => b.selling_price - a.selling_price || byName(a, b))[0];
    if (candidate && !picks.some((pick) => pick.id === candidate.id)) picks.push(candidate);
  }
  return picks;
}

export function snapshotSitemap(): { id: number; updated_at: string }[] {
  return cards
    .map((card) => ({ id: card.id, updated_at: updatedAt.get(card.id) ?? card.created_at }))
    .sort((a, b) => a.id - b.id);
}

export function snapshotMeta(): { generatedAt: string; products: number } {
  return { generatedAt: snapshot.generated_at, products: cards.length };
}
