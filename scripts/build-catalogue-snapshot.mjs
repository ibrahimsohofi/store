// Exports the storefront catalogue into `src/data/catalogue-snapshot.json`.
//
// The deployment reads the live MySQL catalogue (`products_manager`); when that database is not
// reachable — e.g. on a host that cannot see the shop server — the site falls back to this snapshot
// so the catalogue, product pages, search and sitemap keep working (read-only, orders need the DB).
//
// Only storefront-facing columns are exported (never purchase price, supplier or stock location):
//
//   bun scripts/build-catalogue-snapshot.mjs
//
// Safe to run again when the shop catalogue changes; commit the refreshed snapshot with the code.

import mysql from "mysql2/promise";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "src", "data", "catalogue-snapshot.json");

const HOST = process.env.DB_HOST || "127.0.0.1";
const PORT = Number(process.env.DB_PORT || 3306);
const USER = process.env.DB_USER || "root";
const PASSWORD = process.env.DB_PASSWORD ?? "";
const CATALOGUE_DB = process.env.CATALOGUE_DB_NAME || "products_manager";

const PRODUCT_COLUMNS = [
  "id", "name", "name_fr", "name_ar", "category_id", "selling_price",
  "remaining_stock", "min_stock_level", "unit", "brand", "sku", "barcode",
  "description", "description_fr", "description_ar", "tags",
  "warranty_months", "weight", "dimensions", "image_url",
  "is_active", "created_at", "updated_at",
];

const CATEGORY_COLUMNS = ["id", "name", "name_fr", "name_ar", "description", "description_fr", "description_ar"];

/** Drops null / empty values and turns dates into ISO strings: keeps the snapshot lean. */
function compact(row) {
  const out = {};
  for (const [key, value] of Object.entries(row)) {
    if (value === null || value === undefined) continue;
    if (value instanceof Date) out[key] = value.toISOString();
    else if (typeof value === "string" && value.length > 400) out[key] = value.slice(0, 400);
    else out[key] = value;
  }
  return out;
}

async function main() {
  const conn = await mysql.createConnection({
    host: HOST,
    port: PORT,
    user: USER,
    password: PASSWORD,
    database: CATALOGUE_DB,
    charset: "utf8mb4",
    dateStrings: false,
  });

  try {
    const [categories] = await conn.query(
      `SELECT ${CATEGORY_COLUMNS.map((c) => `\`${c}\``).join(", ")} FROM categories ORDER BY id ASC`,
    );
    const [products] = await conn.query(
      `SELECT ${PRODUCT_COLUMNS.map((c) => `p.\`${c}\``).join(", ")}
       FROM products p
       WHERE p.is_active = 1
       ORDER BY p.id ASC`,
    );

    const snapshot = {
      generated_at: new Date().toISOString(),
      source: `${CATALOGUE_DB}.products`,
      categories: categories.map(compact),
      products: products.map(compact),
    };

    mkdirSync(path.dirname(OUT), { recursive: true });
    writeFileSync(OUT, `${JSON.stringify(snapshot)}\n`);
    const bytes = readFileSync(OUT).length;
    console.log(
      `[snapshot] ${snapshot.products.length} products, ${snapshot.categories.length} categories, ${(bytes / 1024).toFixed(0)} KB → ${path.relative(ROOT, OUT)}`,
    );
  } finally {
    await conn.end();
  }
}

if (!existsSync(OUT)) console.log("[snapshot] first export");
await main();
