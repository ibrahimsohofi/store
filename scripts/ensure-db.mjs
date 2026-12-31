// Prepares the databases the storefront needs, before `next dev` starts.
//
//   1. starts the local MariaDB / MySQL service when nothing listens on DB_PORT
//   2. creates the website database (orders, order_items, contact_messages, accounts, sessions)
//   3. imports manager/databases/*.sql when the catalogue databases are missing
//
// Run by `bun run dev` (bun loads .env automatically). Safe to run again and again.

import { spawn } from "node:child_process";
import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import mysql from "mysql2/promise";

const HOST = process.env.DB_HOST || "127.0.0.1";
const PORT = Number(process.env.DB_PORT || 3306);
const USER = process.env.DB_USER || "root";
const PASSWORD = process.env.DB_PASSWORD ?? "";
const WEBSITE_DB = process.env.WEBSITE_DB_NAME || "sohofibrico_website";
const CATALOGUE_DB = process.env.CATALOGUE_DB_NAME || "products_manager";
const SALES_DB = process.env.SALES_DB_NAME || "bricojamal";
const ROOT = path.resolve(import.meta.dirname, "..");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isListening = () =>
  new Promise((resolve) => {
    const socket = net.connect({ host: HOST, port: PORT });
    const done = (value) => {
      socket.destroy();
      resolve(value);
    };
    socket.setTimeout(1500, () => done(false));
    socket.once("connect", () => done(true));
    socket.once("error", () => done(false));
  });

const run = (command, args) =>
  new Promise((resolve) => {
    execFile(command, args, { timeout: 20000 }, (error) => resolve(!error));
  });

const SERVICE_CANDIDATES = [
  ["sudo", ["service", "mariadb", "start"]],
  ["sudo", ["service", "mysql", "start"]],
  ["sudo", ["systemctl", "start", "mysql"]],
  ["sudo", ["systemctl", "start", "mariadb"]],
  ["service", ["mariadb", "start"]],
  ["service", ["mysql", "start"]],
];

async function ensureServer() {
  if (await isListening()) return true;
  console.log(`[db] nothing on ${HOST}:${PORT}, starting the database service…`);
  for (const [command, args] of SERVICE_CANDIDATES) {
    await run(command, args);
    if (await isListening()) break;
  }
  const deadline = Date.now() + 25000;
  while (Date.now() < deadline) {
    if (await isListening()) return true;
    await sleep(500);
  }
  return false;
}

const WEBSITE_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS orders (
     id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
     order_number VARCHAR(20) NOT NULL UNIQUE,
     customer_name VARCHAR(120) NOT NULL,
     phone VARCHAR(40) NOT NULL,
     email VARCHAR(160) NULL,
     city VARCHAR(120) NULL,
     address VARCHAR(255) NULL,
     delivery_method ENUM('pickup','delivery') NOT NULL DEFAULT 'pickup',
     notes VARCHAR(500) NULL,
     status ENUM('pending','confirmed','ready','completed','cancelled') NOT NULL DEFAULT 'pending',
     items_count INT UNSIGNED NOT NULL DEFAULT 0,
     subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
     total DECIMAL(10,2) NOT NULL DEFAULT 0,
     has_quote TINYINT(1) NOT NULL DEFAULT 0,
     created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
     INDEX idx_orders_status (status),
     INDEX idx_orders_created (created_at)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS order_items (
     id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
     order_id INT UNSIGNED NOT NULL,
     product_id INT NOT NULL,
     product_name VARCHAR(255) NOT NULL,
     category_id INT NULL,
     quantity INT UNSIGNED NOT NULL,
     unit_price DECIMAL(10,2) NOT NULL DEFAULT 0,
     line_total DECIMAL(10,2) NOT NULL DEFAULT 0,
     price_on_request TINYINT(1) NOT NULL DEFAULT 0,
     INDEX idx_items_order (order_id),
     INDEX idx_items_product (product_id),
     CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS contact_messages (
     id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
     name VARCHAR(120) NOT NULL,
     contact VARCHAR(160) NOT NULL,
     message TEXT NOT NULL,
     created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
     INDEX idx_messages_created (created_at)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  // Customer accounts (login / signup). Same DDL as src/lib/account-schema.ts.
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
];

/** `orders.account_id` links an order to the customer account that placed it (NULL = guest). */
async function ensureOrderAccountColumn(conn) {
  const [rows] = await conn.query(
    `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'account_id'`,
  );
  if (Number(rows[0]?.n ?? 0) === 0) {
    await conn.query(
      "ALTER TABLE orders ADD COLUMN account_id INT UNSIGNED NULL, ADD INDEX idx_orders_account (account_id)",
    );
  }
}

async function ensureWebsiteSchema(conn) {
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${WEBSITE_DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await conn.changeUser({ database: WEBSITE_DB });
  for (const statement of WEBSITE_SCHEMA) await conn.query(statement);
  await ensureOrderAccountColumn(conn);
}

async function databaseExists(conn, name) {
  const [rows] = await conn.query(
    "SELECT SCHEMA_NAME FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ?",
    [name],
  );
  return rows.length > 0;
}

async function importDump(name, file) {
  const dumpPath = path.join(ROOT, "manager", "databases", file);
  if (!existsSync(dumpPath)) {
    console.warn(`[db] ${file} not found, ${name} left empty`);
    return false;
  }
  console.log(`[db] importing ${file} into ${name}…`);
  return new Promise((resolve) => {
    const child = spawn(
      "mysql",
      ["-h", HOST, "-P", String(PORT), "-u", USER, ...(PASSWORD ? [`-p${PASSWORD}`] : []), name],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    child.stdin.end(readFileSync(dumpPath));
    child.on("error", () => resolve(false));
    child.on("close", (code) => resolve(code === 0));
  });
}

async function main() {
  if (!(await ensureServer())) {
    console.warn(
      `[db] could not reach ${HOST}:${PORT}. Start MySQL/MariaDB and import ` +
        "manager/databases/products_manager.sql and bricojamal.sql, then run `bun run dev` again.",
    );
    return;
  }

  const conn = await mysql.createConnection({
    host: HOST,
    port: PORT,
    user: USER,
    password: PASSWORD,
    multipleStatements: false,
  });

  try {
    await ensureWebsiteSchema(conn);

    // Catalogue databases used by the shop (read-only for the website).
    for (const [name, file, probe] of [
      [CATALOGUE_DB, "products_manager.sql", "SELECT COUNT(*) AS n FROM products"],
      [SALES_DB, "bricojamal.sql", "SELECT COUNT(*) AS n FROM sales"],
    ]) {
      if (!(await databaseExists(conn, name))) {
        await conn.query(
          `CREATE DATABASE \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
        );
        await importDump(name, file);
      }
      await conn.changeUser({ database: name });
      try {
        const [rows] = await conn.query(probe);
        console.log(`[db] ${name}: ${rows[0].n} rows`);
      } catch {
        console.log(`[db] ${name}: ready`);
      }
      await conn.changeUser({ database: WEBSITE_DB });
    }

    const [orderRows] = await conn.query("SELECT COUNT(*) AS n FROM orders");
    console.log(
      `[db] website database ready: ${WEBSITE_DB} (${orderRows[0].n} order${orderRows[0].n === 1 ? "" : "s"})`,
    );
  } finally {
    await conn.end();
  }
}

try {
  await main();
} catch (error) {
  console.warn(`[db] setup warning: ${error.message}`);
}
process.exit(0);
