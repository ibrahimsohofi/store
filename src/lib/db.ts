import mysql, { type Pool, type RowDataPacket } from "mysql2/promise";

/** The catalogue is owned by products_manager; this site only ever reads from it. */
export const CATALOGUE_DB = process.env.CATALOGUE_DB_NAME || "products_manager";
/** Orders and messages placed on the website live in their own database. */
export const WEBSITE_DB = process.env.WEBSITE_DB_NAME || "sohofibrico_website";

const baseConfig = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD ?? "",
  waitForConnections: true,
  connectionLimit: 8,
  queueLimit: 0,
  charset: "utf8mb4",
  decimalNumbers: true,
  enableKeepAlive: true,
  connectTimeout: 8000,
};

type Pools = { catalogue?: Pool; website?: Pool };
const globalPools = globalThis as unknown as { __sbPools?: Pools };
const pools: Pools = (globalPools.__sbPools ??= {});

export function cataloguePool(): Pool {
  if (!pools.catalogue) {
    pools.catalogue = mysql.createPool({ ...baseConfig, database: CATALOGUE_DB });
  }
  return pools.catalogue;
}

export function websitePool(): Pool {
  if (!pools.website) {
    pools.website = mysql.createPool({ ...baseConfig, database: WEBSITE_DB });
  }
  return pools.website;
}

/* ----------------------------------------------------------- availability -- */

/** Marker code used when we already know the database cannot be reached. */
export const DB_UNREACHABLE = "DB_UNREACHABLE";

const CONNECTION_CODES = new Set([
  DB_UNREACHABLE,
  "ECONNREFUSED",
  "ECONNRESET",
  "ENOTFOUND",
  "ETIMEDOUT",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "EAI_AGAIN",
  "PROTOCOL_CONNECTION_LOST",
  "ER_ACCESS_DENIED_ERROR",
  "ER_CON_COUNT_ERROR",
  "ER_HOST_IS_BLOCKED",
  "HANDSHAKE_SSL_ERROR",
]);

const CONNECTION_MESSAGE = /ECONNREFUSED|ENOTFOUND|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|connect ETIMEDOUT|Connection lost|Cannot enqueue/i;

/**
 * True when an error means "the database itself cannot be reached" (as opposed to a bad query).
 * Callers use this to serve a fallback or a friendly message instead of a generic failure.
 */
export function isConnectionFailure(error: unknown): boolean {
  if (!error) return false;
  const err = error as { code?: string; message?: string; errors?: { code?: string }[] };
  if (err.code && CONNECTION_CODES.has(err.code)) return true;
  if (Array.isArray(err.errors) && err.errors.some((inner) => inner.code && CONNECTION_CODES.has(inner.code))) {
    return true;
  }
  return typeof err.message === "string" && CONNECTION_MESSAGE.test(err.message);
}

const globalState = globalThis as unknown as { __sbDbDownUntil?: number };
const DOWN_WINDOW_MS = 30_000;

/** Remember that the database is unreachable so the next requests fail fast (they use fallbacks). */
export function markDatabaseDown(windowMs = DOWN_WINDOW_MS): void {
  globalState.__sbDbDownUntil = Date.now() + windowMs;
}

export function databaseMarkedDown(): boolean {
  return Date.now() < (globalState.__sbDbDownUntil ?? 0);
}

function unreachable(): Error & { code: string } {
  const error = new Error("database unreachable") as Error & { code: string };
  error.code = DB_UNREACHABLE;
  return error;
}

async function runQuery<T extends RowDataPacket>(
  pool: Pool,
  sql: string,
  params: unknown[],
): Promise<T[]> {
  if (databaseMarkedDown()) throw unreachable();
  try {
    const [rows] = await pool.query<T[]>(sql, params);
    return rows;
  } catch (error) {
    if (isConnectionFailure(error)) markDatabaseDown();
    throw error;
  }
}

export async function queryCatalogue<T extends RowDataPacket>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  return runQuery<T>(cataloguePool(), sql, params);
}

export async function queryWebsite<T extends RowDataPacket>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  return runQuery<T>(websitePool(), sql, params);
}

/**
 * Quick probe of the website database: false only when the server cannot be reached at all.
 * Used by the shop inbox (`/admin`) to tell "no orders yet" from "orders cannot be read".
 */
export async function websiteReachable(): Promise<boolean> {
  if (databaseMarkedDown()) return false;
  try {
    await queryWebsite("SELECT 1 AS ok");
    return true;
  } catch (error) {
    return !isConnectionFailure(error);
  }
}

export async function withWebsiteTransaction<T>(
  run: (conn: mysql.PoolConnection) => Promise<T>,
): Promise<T> {
  if (databaseMarkedDown()) throw unreachable();
  const conn = await websitePool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await run(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}
