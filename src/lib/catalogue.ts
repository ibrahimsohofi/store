import type { RowDataPacket } from "mysql2/promise";
import {
  PER_PAGE,
  SORT_KEYS,
  STOCK_FILTERS,
  type SortKey,
  type StockFilter,
} from "@/lib/catalogue-shared";
import { PRICE_ON_REQUEST_MAX } from "@/lib/format";
import {
  snapshotArrivals,
  snapshotBudgetPicks,
  snapshotCategories,
  snapshotHeroPicks,
  snapshotListProducts,
  snapshotPriceBounds,
  snapshotProduct,
  snapshotRelated,
  snapshotSitemap,
  snapshotStats,
  snapshotSuggestions,
} from "@/lib/catalogue-snapshot";
import { isConnectionFailure, queryCatalogue } from "@/lib/db";

export { PER_PAGE, SORT_KEYS, STOCK_FILTERS };
export type { SortKey, StockFilter };

/* ------------------------------------------------------------------ types -- */

export type Category = {
  id: number;
  name: string;
  name_fr: string | null;
  name_ar: string | null;
  description: string | null;
  description_fr: string | null;
  description_ar: string | null;
  product_count: number;
  in_stock_count: number;
};

export type ProductCardData = {
  id: number;
  name: string;
  name_fr: string | null;
  name_ar: string | null;
  category_id: number | null;
  category_name: string | null;
  category_name_fr: string | null;
  category_name_ar: string | null;
  selling_price: number;
  remaining_stock: number;
  min_stock_level: number;
  unit: string;
  brand: string | null;
  sku: string | null;
  barcode: string | null;
  created_at: string;
};

export type ProductDetailData = ProductCardData & {
  description: string | null;
  description_fr: string | null;
  description_ar: string | null;
  tags: string | null;
  warranty_months: number | null;
  weight: number | null;
  dimensions: string | null;
  image_url: string | null;
  category_description: string | null;
  category_description_fr: string | null;
  category_description_ar: string | null;
};

export type CatalogueQuery = {
  q: string;
  categoryId: number | null;
  stock: StockFilter;
  min: number | null;
  max: number | null;
  sort: SortKey;
  page: number;
};

/* ---------------------------------------------------------- row selection -- */

const CARD_COLUMNS = `
  p.id, p.name, p.name_fr, p.name_ar, p.category_id, p.selling_price,
  p.remaining_stock, p.min_stock_level, p.unit, p.brand, p.sku, p.barcode, p.created_at,
  c.name AS category_name, c.name_fr AS category_name_fr, c.name_ar AS category_name_ar
`;

const DETAIL_COLUMNS = `
  ${CARD_COLUMNS},
  p.description, p.description_fr, p.description_ar, p.tags,
  p.warranty_months, p.weight, p.dimensions, p.image_url,
  c.description AS category_description,
  c.description_fr AS category_description_fr,
  c.description_ar AS category_description_ar
`;

const FROM = `FROM products p LEFT JOIN categories c ON c.id = p.category_id`;

const asString = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

const asNumber = (value: unknown, fallback = 0): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const toIso = (value: unknown): string => {
  if (value instanceof Date) return value.toISOString();
  return value ? String(value) : new Date(0).toISOString();
};

/* eslint-disable @typescript-eslint/no-explicit-any */
const mapCard = (row: any): ProductCardData => ({
  id: asNumber(row.id),
  name: String(row.name ?? ""),
  name_fr: asString(row.name_fr),
  name_ar: asString(row.name_ar),
  category_id: row.category_id === null || row.category_id === undefined ? null : asNumber(row.category_id),
  category_name: asString(row.category_name),
  category_name_fr: asString(row.category_name_fr),
  category_name_ar: asString(row.category_name_ar),
  selling_price: asNumber(row.selling_price),
  remaining_stock: asNumber(row.remaining_stock),
  min_stock_level: asNumber(row.min_stock_level, 10),
  unit: asString(row.unit) ?? "piece",
  brand: asString(row.brand),
  sku: asString(row.sku),
  barcode: asString(row.barcode),
  created_at: toIso(row.created_at),
});

const mapDetail = (row: any): ProductDetailData => ({
  ...mapCard(row),
  description: asString(row.description),
  description_fr: asString(row.description_fr),
  description_ar: asString(row.description_ar),
  tags: asString(row.tags),
  warranty_months: row.warranty_months === null || row.warranty_months === undefined ? null : asNumber(row.warranty_months),
  weight: row.weight === null || row.weight === undefined ? null : asNumber(row.weight),
  dimensions: asString(row.dimensions),
  image_url: asString(row.image_url),
  category_description: asString(row.category_description),
  category_description_fr: asString(row.category_description_fr),
  category_description_ar: asString(row.category_description_ar),
});
/* eslint-enable @typescript-eslint/no-explicit-any */

/* ------------------------------------------------------------- categories -- */

export async function getCategories(): Promise<Category[]> {
  try {
    const rows = await queryCatalogue<
      RowDataPacket & {
        id: number;
        name: string;
        name_fr: string | null;
        name_ar: string | null;
        description: string | null;
        description_fr: string | null;
        description_ar: string | null;
        product_count: number;
        in_stock_count: number;
      }
    >(
      `SELECT c.id, c.name, c.name_fr, c.name_ar, c.description, c.description_fr, c.description_ar,
              COUNT(p.id) AS product_count,
              COALESCE(SUM(p.remaining_stock > 0), 0) AS in_stock_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
       GROUP BY c.id, c.name, c.name_fr, c.name_ar, c.description, c.description_fr, c.description_ar
       ORDER BY product_count DESC, c.name ASC`,
    );
    return rows.map((row) => ({
      id: asNumber(row.id),
      name: String(row.name ?? ""),
      name_fr: asString(row.name_fr),
      name_ar: asString(row.name_ar),
      description: asString(row.description),
      description_fr: asString(row.description_fr),
      description_ar: asString(row.description_ar),
      product_count: asNumber(row.product_count),
      in_stock_count: asNumber(row.in_stock_count),
    }));
  } catch (error) {
    if (isConnectionFailure(error)) return snapshotCategories();
    console.error("[catalogue] getCategories failed:", (error as Error).message);
    return [];
  }
}

/* ----------------------------------------------------------------- search -- */

const escapeLike = (value: string) => value.replace(/[\\%_]/g, (match) => `\\${match}`);

function buildWhere(query: Partial<CatalogueQuery>) {
  const clauses: string[] = ["p.is_active = 1"];
  const params: unknown[] = [];

  const words = (query.q ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 5);

  for (const word of words) {
    const like = `%${escapeLike(word)}%`;
    const parts = [
      "p.name LIKE ?",
      "p.name_fr LIKE ?",
      "p.name_ar LIKE ?",
      "p.sku LIKE ?",
      "p.barcode LIKE ?",
      "p.brand LIKE ?",
      "c.name LIKE ?",
      "c.name_fr LIKE ?",
      "c.name_ar LIKE ?",
    ];
    params.push(like, like, like, like, like, like, like, like, like);
    if (/^\d+$/.test(word)) {
      parts.push("p.id = ?");
      params.push(Number(word));
    }
    clauses.push(`(${parts.join(" OR ")})`);
  }

  if (query.categoryId) {
    clauses.push("p.category_id = ?");
    params.push(query.categoryId);
  }

  switch (query.stock) {
    case "in":
      clauses.push("p.remaining_stock > 0");
      break;
    case "low":
      clauses.push("p.remaining_stock > 0 AND p.remaining_stock <= p.min_stock_level");
      break;
    case "out":
      clauses.push("p.remaining_stock <= 0");
      break;
    default:
      break;
  }

  const hasMin = query.min !== null && query.min !== undefined;
  const hasMax = query.max !== null && query.max !== undefined;
  const hasPriceFilter = hasMin || hasMax;
  if (hasPriceFilter) {
    clauses.push("p.selling_price > ?");
    params.push(PRICE_ON_REQUEST_MAX);
  }
  if (query.min !== null && query.min !== undefined) {
    clauses.push("p.selling_price >= ?");
    params.push(query.min);
  }
  if (query.max !== null && query.max !== undefined) {
    clauses.push("p.selling_price <= ?");
    params.push(query.max);
  }

  return { sql: clauses.join(" AND "), params };
}

// Every sort ends on `p.id ASC`: two references can share a name with different prices, and an
// unspecified tie-break would shuffle items between pages.
const ORDER_BY: Record<SortKey, string> = {
  pertinence: "(p.remaining_stock > 0) DESC, (p.selling_price > 1) DESC, p.name ASC, p.id ASC",
  price_asc: "(p.selling_price <= 1) ASC, p.selling_price ASC, p.name ASC, p.id ASC",
  price_desc: "(p.selling_price <= 1) ASC, p.selling_price DESC, p.name ASC, p.id ASC",
  name_asc: "p.name ASC, p.id ASC",
  name_desc: "p.name DESC, p.id ASC",
  newest: "p.created_at DESC, p.id DESC",
};

export type CatalogueResult = {
  products: ProductCardData[];
  total: number;
  page: number;
  totalPages: number;
  ok: boolean;
};

export async function listProducts(query: CatalogueQuery): Promise<CatalogueResult> {
  const where = buildWhere(query);
  const safePage = Math.max(1, Number.isFinite(query.page) ? Math.trunc(query.page) : 1);
  const orderBy = ORDER_BY[query.sort] ?? ORDER_BY.pertinence;

  try {
    const countRows = await queryCatalogue<RowDataPacket & { total: number }>(
      `SELECT COUNT(*) AS total ${FROM} WHERE ${where.sql}`,
      where.params,
    );
    const total = asNumber(countRows[0]?.total);
    const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
    const page = Math.min(safePage, totalPages);

    const rows = await queryCatalogue<RowDataPacket>(
      `SELECT ${CARD_COLUMNS} ${FROM} WHERE ${where.sql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...where.params, PER_PAGE, (page - 1) * PER_PAGE],
    );

    return { products: rows.map(mapCard), total, page, totalPages, ok: true };
  } catch (error) {
    if (isConnectionFailure(error)) return snapshotListProducts(query);
    console.error("[catalogue] listProducts failed:", (error as Error).message);
    return { products: [], total: 0, page: 1, totalPages: 1, ok: false };
  }
}

export async function getPriceBounds(): Promise<{ min: number; max: number }> {
  try {
    const rows = await queryCatalogue<RowDataPacket & { min_price: number; max_price: number }>(
      `SELECT MIN(p.selling_price) AS min_price, MAX(p.selling_price) AS max_price
       FROM products p WHERE p.is_active = 1 AND p.selling_price > ?`,
      [PRICE_ON_REQUEST_MAX],
    );
    return {
      min: Math.floor(asNumber(rows[0]?.min_price, 0)),
      max: Math.ceil(asNumber(rows[0]?.max_price, 1000)),
    };
  } catch (error) {
    if (isConnectionFailure(error)) return snapshotPriceBounds();
    return { min: 0, max: 1000 };
  }
}

/* ------------------------------------------------------------- single item -- */

export async function getProduct(id: number): Promise<ProductDetailData | null> {
  try {
    const rows = await queryCatalogue<RowDataPacket>(
      `SELECT ${DETAIL_COLUMNS} ${FROM} WHERE p.id = ? AND p.is_active = 1 LIMIT 1`,
      [id],
    );
    return rows[0] ? mapDetail(rows[0]) : null;
  } catch (error) {
    if (isConnectionFailure(error)) return snapshotProduct(id);
    console.error("[catalogue] getProduct failed:", (error as Error).message);
    return null;
  }
}

export async function getRelatedProducts(product: ProductDetailData, limit = 8): Promise<ProductCardData[]> {
  if (!product.category_id) return [];
  try {
    const rows = await queryCatalogue<RowDataPacket>(
      `SELECT ${CARD_COLUMNS} ${FROM}
       WHERE p.is_active = 1 AND p.id <> ? AND p.category_id = ? AND p.remaining_stock > 0
       ORDER BY ABS(p.selling_price - ?) ASC, p.name ASC LIMIT ?`,
      [product.id, product.category_id, product.selling_price, limit],
    );
    let related = rows.map(mapCard);
    if (related.length >= Math.min(limit, 4)) return related;

    // Not enough priced neighbours: complete with other available products around the same price.
    const exclude = [product.id, ...related.map((item) => item.id)];
    const extra = await queryCatalogue<RowDataPacket>(
      `SELECT ${CARD_COLUMNS} ${FROM}
       WHERE p.is_active = 1 AND p.remaining_stock > 0 AND p.id NOT IN (?)
       ORDER BY ABS(p.selling_price - ?) ASC, p.name ASC LIMIT ?`,
      [exclude, product.selling_price, limit - related.length],
    );
    related = [...related, ...extra.map(mapCard)];
    return related;
  } catch (error) {
    if (isConnectionFailure(error)) return snapshotRelated(product, limit);
    return [];
  }
}

/* ------------------------------------------------------------ suggestions -- */

export type SuggestionResult = { results: ProductCardData[]; total: number };

/** Typeahead lookup for the header search (name, reference, barcode, rayon). */
export async function searchSuggestions(query: string, limit = 6): Promise<SuggestionResult> {
  const q = query.trim().slice(0, 60);
  if (q.length < 2) return { results: [], total: 0 };
  const where = buildWhere({ q });
  const cap = Math.min(Math.max(limit, 1), 10);
  try {
    const [countRows, rows] = await Promise.all([
      queryCatalogue<RowDataPacket & { total: number }>(
        `SELECT COUNT(*) AS total ${FROM} WHERE ${where.sql}`,
        where.params,
      ),
      queryCatalogue<RowDataPacket>(
        `SELECT ${CARD_COLUMNS} ${FROM} WHERE ${where.sql}
         ORDER BY (p.remaining_stock > 0) DESC, (p.selling_price > 1) DESC, p.name ASC, p.id ASC LIMIT ?`,
        [...where.params, cap],
      ),
    ]);
    return { results: rows.map(mapCard), total: asNumber(countRows[0]?.total) };
  } catch (error) {
    if (isConnectionFailure(error)) return snapshotSuggestions(q, cap);
    console.error("[catalogue] searchSuggestions failed:", (error as Error).message);
    return { results: [], total: 0 };
  }
}

/* --------------------------------------------------------------- curation -- */

export async function getCatalogueStats(): Promise<{
  total: number;
  available: number;
  out: number;
}> {
  try {
    const rows = await queryCatalogue<
      RowDataPacket & { total: number; available: number; out_count: number }
    >(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(p.remaining_stock > 0), 0) AS available,
              COALESCE(SUM(p.remaining_stock <= 0), 0) AS out_count
       FROM products p WHERE p.is_active = 1`,
    );
    return {
      total: asNumber(rows[0]?.total),
      available: asNumber(rows[0]?.available),
      out: asNumber(rows[0]?.out_count),
    };
  } catch (error) {
    if (isConnectionFailure(error)) return snapshotStats();
    return { total: 0, available: 0, out: 0 };
  }
}

export async function getArrivals(limit = 8): Promise<ProductCardData[]> {
  try {
    const rows = await queryCatalogue<RowDataPacket>(
      `SELECT ${CARD_COLUMNS} ${FROM}
       WHERE p.is_active = 1 AND p.remaining_stock > 0 AND p.selling_price > ?
       ORDER BY p.created_at DESC, p.id DESC LIMIT ?`,
      [PRICE_ON_REQUEST_MAX, limit],
    );
    return rows.map(mapCard);
  } catch (error) {
    if (isConnectionFailure(error)) return snapshotArrivals(limit);
    return [];
  }
}

export async function getBudgetPicks(limit = 8): Promise<ProductCardData[]> {
  try {
    const rows = await queryCatalogue<RowDataPacket>(
      `SELECT ${CARD_COLUMNS} ${FROM}
       WHERE p.is_active = 1 AND p.remaining_stock > 0 AND p.selling_price > ? AND p.selling_price <= 50
       ORDER BY p.selling_price ASC, p.id ASC LIMIT ?`,
      [PRICE_ON_REQUEST_MAX, limit],
    );
    return rows.map(mapCard);
  } catch (error) {
    if (isConnectionFailure(error)) return snapshotBudgetPicks(limit);
    return [];
  }
}

/** Three in-stock, priced, recognisable products for the hero panel. */
export async function getHeroPicks(): Promise<ProductCardData[]> {
  const keywords = ["MARTEAU", "PEINTURE", "ROBINET", "AMPOULE", "PERCEUSE", "RALLONGE"];
  const picks: ProductCardData[] = [];
  try {
    for (const keyword of keywords) {
      if (picks.length >= 3) break;
      const rows = await queryCatalogue<RowDataPacket>(
        `SELECT ${CARD_COLUMNS} ${FROM}
         WHERE p.is_active = 1 AND p.remaining_stock > 0 AND p.selling_price > ? AND p.name LIKE ?
         ORDER BY p.selling_price DESC LIMIT 1`,
        [PRICE_ON_REQUEST_MAX, `%${keyword}%`],
      );
      const pick = rows[0] ? mapCard(rows[0]) : null;
      if (pick && !picks.some((item) => item.id === pick.id)) picks.push(pick);
    }
    return picks;
  } catch (error) {
    if (isConnectionFailure(error)) return snapshotHeroPicks();
    return [];
  }
}

/* ------------------------------------------------------------------ params -- */

/** Lightweight list for sitemap.xml (every active reference). */
export async function getSitemapProducts(): Promise<{ id: number; updated_at: string }[]> {
  try {
    const rows = await queryCatalogue<RowDataPacket & { id: number; updated_at: unknown }>(
      `SELECT id, updated_at FROM products WHERE is_active = 1 ORDER BY id ASC`,
    );
    return rows.map((row) => ({ id: asNumber(row.id), updated_at: toIso(row.updated_at) }));
  } catch (error) {
    if (isConnectionFailure(error)) return snapshotSitemap();
    return [];
  }
}

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? (value[0] ?? "") : (value ?? "");

export function parseCatalogueParams(params: SearchParams): Omit<CatalogueQuery, "categoryId"> & {
  categorySlug: string;
} {
  const sortRaw = first(params.sort) as SortKey;
  const stockRaw = first(params.stock) as StockFilter;
  const numberOrNull = (value: string): number | null => {
    if (value.trim() === "") return null;
    const n = Number(value.replace(",", "."));
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  const pageRaw = Number.parseInt(first(params.page), 10);

  return {
    q: first(params.q).slice(0, 80),
    categorySlug: first(params.category).slice(0, 60),
    stock: STOCK_FILTERS.includes(stockRaw) ? stockRaw : "all",
    min: numberOrNull(first(params.min)),
    max: numberOrNull(first(params.max)),
    sort: SORT_KEYS.includes(sortRaw) ? sortRaw : "pertinence",
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1,
  };
}
