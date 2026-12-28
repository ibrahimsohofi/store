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

export async function queryCatalogue<T extends RowDataPacket>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const [rows] = await cataloguePool().query<T[]>(sql, params);
  return rows;
}

export async function queryWebsite<T extends RowDataPacket>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const [rows] = await websitePool().query<T[]>(sql, params);
  return rows;
}

export async function withWebsiteTransaction<T>(
  run: (conn: mysql.PoolConnection) => Promise<T>,
): Promise<T> {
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
