/**
 * Database objects used by customer accounts (`sohofibrico_website`).
 *
 * Kept in its own module (no Next request APIs) so both the order code and the account code can
 * call `ensureAccountSchema()`. The statements are idempotent: a deployment whose database was
 * created before accounts existed gets the tables/column on the first request that needs them.
 * `scripts/ensure-db.mjs` also creates them during local setup.
 */
import type { RowDataPacket } from "mysql2/promise";
import { websitePool } from "@/lib/db";

export const ACCOUNT_SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS accounts (
     id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
     full_name VARCHAR(120) NOT NULL,
     phone VARCHAR(40) NOT NULL,
     email VARCHAR(160) NOT NULL,
     password_hash VARCHAR(255) NOT NULL,
     city VARCHAR(120) NULL,
     address VARCHAR(255) NULL,
     delivery_method ENUM('pickup','delivery') NOT NULL DEFAULT 'pickup',
     created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
     UNIQUE KEY uq_accounts_email (email),
     INDEX idx_accounts_created (created_at)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS sessions (
     id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
     account_id INT UNSIGNED NOT NULL,
     token_hash CHAR(64) NOT NULL,
     user_agent VARCHAR(255) NULL,
     created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
     expires_at TIMESTAMP NOT NULL,
     UNIQUE KEY uq_sessions_token (token_hash),
     INDEX idx_sessions_account (account_id),
     INDEX idx_sessions_expires (expires_at),
     CONSTRAINT fk_sessions_account FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
] as const;

const globalSchema = globalThis as unknown as { __sbAccountSchema?: Promise<boolean> };

async function runSchema(): Promise<boolean> {
  const pool = websitePool();
  for (const statement of ACCOUNT_SCHEMA_STATEMENTS) {
    await pool.query(statement);
  }

  // `orders.account_id` links an order to the account that placed it (NULL for guest orders).
  const [columns] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'account_id'`,
  );
  if (Number(columns[0]?.n ?? 0) === 0) {
    try {
      await pool.query(
        "ALTER TABLE orders ADD COLUMN account_id INT UNSIGNED NULL, ADD INDEX idx_orders_account (account_id)",
      );
    } catch (error) {
      // The orders table may not exist yet on a blank database (ensure-db.mjs creates it).
      const code = (error as { code?: string }).code;
      if (code !== "ER_NO_SUCH_TABLE" && code !== "ER_DUP_FIELDNAME") throw error;
    }
  }
  return true;
}

/** Creates the account tables / column once per server process. Resolves to false on failure. */
export function ensureAccountSchema(): Promise<boolean> {
  if (!globalSchema.__sbAccountSchema) {
    globalSchema.__sbAccountSchema = runSchema().catch((error) => {
      globalSchema.__sbAccountSchema = undefined;
      console.error("[accounts] schema check failed:", (error as Error).message);
      return false;
    });
  }
  return globalSchema.__sbAccountSchema;
}
