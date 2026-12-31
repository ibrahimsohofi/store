import { randomInt } from "node:crypto";
import type { RowDataPacket, ResultSetHeader, PoolConnection } from "mysql2/promise";
import { ensureAccountSchema } from "@/lib/account-schema";
import { isConnectionFailure, queryCatalogue, queryWebsite, withWebsiteTransaction } from "@/lib/db";
import { PRICE_ON_REQUEST_MAX } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { type DeliveryMethod, ORDER_STATUSES, type OrderStatus } from "@/lib/order-statuses";

/* ------------------------------------------------------------------ types -- */

export { ORDER_STATUSES };
export type { DeliveryMethod, OrderStatus };

export type OrderItemInput = { id: number; quantity: number };

export type OrderDraft = {
  items: OrderItemInput[];
  customerName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  deliveryMethod: DeliveryMethod;
  notes: string;
};

export type OrderItem = {
  id: number;
  product_id: number;
  product_name: string;
  category_id: number | null;
  quantity: number;
  unit_price: number;
  line_total: number;
  price_on_request: boolean;
};

export type Order = {
  id: number;
  order_number: string;
  customer_name: string;
  phone: string;
  email: string | null;
  city: string | null;
  address: string | null;
  delivery_method: DeliveryMethod;
  notes: string | null;
  status: OrderStatus;
  items_count: number;
  subtotal: number;
  total: number;
  has_quote: boolean;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
};

/* ------------------------------------------------------------- validation -- */

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

const asText = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

export const PHONE_RE = /^[+0-9][0-9 ().-]{5,23}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type FieldErrors = Partial<Record<keyof OrderDraft | "items", string>>;

export function validateOrderPayload(
  payload: unknown,
): { ok: true; draft: OrderDraft } | { ok: false; fields: FieldErrors } {
  const raw = asRecord(payload);
  const fields: FieldErrors = {};

  /* items */
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const merged = new Map<number, number>();
  for (const entry of rawItems) {
    const item = asRecord(entry);
    const id = Number(item.id);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(quantity) || quantity <= 0) continue;
    merged.set(id, Math.min(99, (merged.get(id) ?? 0) + quantity));
  }
  const items = [...merged.entries()].map(([id, quantity]) => ({ id, quantity }));
  if (items.length === 0) fields.items = "empty_cart";
  if (items.length > 40) fields.items = "too_many_items";

  const customerName = asText(raw.customerName);
  if (customerName.length < 2) fields.customerName = "too_short";
  if (customerName.length > 120) fields.customerName = "too_long";

  const phone = asText(raw.phone).replace(/\s+/g, " ");
  if (phone === "") fields.phone = "required";
  else if (!PHONE_RE.test(phone)) fields.phone = "invalid";

  const email = asText(raw.email);
  if (email !== "" && !EMAIL_RE.test(email)) fields.email = "invalid";
  if (email.length > 160) fields.email = "too_long";

  const deliveryMethod: DeliveryMethod = raw.deliveryMethod === "delivery" ? "delivery" : "pickup";

  const city = asText(raw.city);
  if (deliveryMethod === "delivery" && city.length < 2) fields.city = "required";
  if (city.length > 120) fields.city = "too_long";

  const address = asText(raw.address);
  if (deliveryMethod === "delivery" && address.length < 5) fields.address = "required";
  if (address.length > 255) fields.address = "too_long";

  const notes = asText(raw.notes);
  if (notes.length > 500) fields.notes = "too_long";

  if (Object.keys(fields).length > 0) return { ok: false, fields };

  return {
    ok: true,
    draft: { items, customerName, phone, email, city, address, deliveryMethod, notes },
  };
}

/* ----------------------------------------------------------- order number -- */

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function orderNumber(): string {
  let code = "";
  for (let i = 0; i < 6; i += 1) code += ALPHABET[randomInt(ALPHABET.length)];
  return `${siteConfig.orderPrefix}-${code}`;
}

/* --------------------------------------------------------------- creation -- */

export type OrderProblem = {
  id: number;
  name: string;
  code: "missing" | "out_of_stock" | "insufficient_stock";
  available: number;
};

export type CreateOrderResult =
  | { ok: true; orderNumber: string }
  | { ok: false; error: "stock"; problems: OrderProblem[] }
  | { ok: false; error: "unavailable" }
  | { ok: false; error: "server" };

type CatalogueRow = RowDataPacket & {
  id: number;
  name: string;
  selling_price: number;
  remaining_stock: number;
  category_id: number | null;
};

export async function createOrder(
  draft: OrderDraft,
  /** Customer account that placed the order (null / omitted for guest checkout). */
  accountId: number | null = null,
): Promise<CreateOrderResult> {
  try {
    // Makes sure `orders.account_id` exists before the INSERT below uses it.
    if (accountId !== null) await ensureAccountSchema();
    const ids = draft.items.map((item) => item.id);
    const rows = await queryCatalogue<CatalogueRow>(
      `SELECT id, name, selling_price, remaining_stock, category_id
       FROM products WHERE is_active = 1 AND id IN (?)`,
      [ids],
    );
    const byId = new Map(rows.map((row) => [Number(row.id), row]));

    const problems: OrderProblem[] = [];
    const lines: {
      product_id: number;
      product_name: string;
      category_id: number | null;
      quantity: number;
      unit_price: number;
      line_total: number;
      price_on_request: boolean;
    }[] = [];

    for (const item of draft.items) {
      const product = byId.get(item.id);
      if (!product) {
        problems.push({ id: item.id, name: `#${item.id}`, code: "missing", available: 0 });
        continue;
      }
      const available = Number(product.remaining_stock ?? 0);
      if (available <= 0) {
        problems.push({ id: item.id, name: product.name, code: "out_of_stock", available: 0 });
        continue;
      }
      if (item.quantity > available) {
        problems.push({ id: item.id, name: product.name, code: "insufficient_stock", available });
        continue;
      }
      const price = Number(product.selling_price ?? 0);
      const onRequest = price <= PRICE_ON_REQUEST_MAX;
      lines.push({
        product_id: Number(product.id),
        product_name: product.name,
        category_id: product.category_id === null ? null : Number(product.category_id),
        quantity: item.quantity,
        unit_price: onRequest ? 0 : price,
        line_total: onRequest ? 0 : Math.round(price * item.quantity * 100) / 100,
        price_on_request: onRequest,
      });
    }

    if (problems.length > 0) return { ok: false, error: "stock", problems };
    if (lines.length === 0) return { ok: false, error: "server" };

    const subtotal = Math.round(lines.reduce((sum, line) => sum + line.line_total, 0) * 100) / 100;
    const itemsCount = lines.reduce((sum, line) => sum + line.quantity, 0);
    const hasQuote = lines.some((line) => line.price_on_request);

    for (let attempt = 0; attempt < 4; attempt += 1) {
      const number = orderNumber();
      try {
        await withWebsiteTransaction(async (conn: PoolConnection) => {
          const [result] = await conn.query<ResultSetHeader>(
            `INSERT INTO orders
               (order_number, customer_name, phone, email, city, address, delivery_method, notes,
                status, items_count, subtotal, total, has_quote, account_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?)`,
            [
              number,
              draft.customerName,
              draft.phone,
              draft.email || null,
              draft.city || null,
              draft.address || null,
              draft.deliveryMethod,
              draft.notes || null,
              itemsCount,
              subtotal,
              subtotal,
              hasQuote ? 1 : 0,
              accountId,
            ],
          );
          const orderId = result.insertId;
          const values = lines.map((line) => [
            orderId,
            line.product_id,
            line.product_name,
            line.category_id,
            line.quantity,
            line.unit_price,
            line.line_total,
            line.price_on_request ? 1 : 0,
          ]);
          await conn.query(
            `INSERT INTO order_items
               (order_id, product_id, product_name, category_id, quantity, unit_price, line_total, price_on_request)
             VALUES ?`,
            [values],
          );
        });
        return { ok: true, orderNumber: number };
      } catch (error) {
        const code = (error as { code?: string }).code;
        if (code === "ER_DUP_ENTRY") continue;
        throw error;
      }
    }
    return { ok: false, error: "server" };
  } catch (error) {
    // No database reachable (deployment without a hosted MySQL): the order cannot be stored.
    if (isConnectionFailure(error)) return { ok: false, error: "unavailable" };
    console.error("[orders] createOrder failed:", (error as Error).message);
    return { ok: false, error: "server" };
  }
}

/* ------------------------------------------------------------------ reads -- */

/* eslint-disable @typescript-eslint/no-explicit-any */
const mapOrder = (row: any, items: OrderItem[]): Order => ({
  id: Number(row.id),
  order_number: String(row.order_number),
  customer_name: String(row.customer_name),
  phone: String(row.phone),
  email: row.email ? String(row.email) : null,
  city: row.city ? String(row.city) : null,
  address: row.address ? String(row.address) : null,
  delivery_method: row.delivery_method === "delivery" ? "delivery" : "pickup",
  notes: row.notes ? String(row.notes) : null,
  status: ORDER_STATUSES.includes(row.status as OrderStatus) ? (row.status as OrderStatus) : "pending",
  items_count: Number(row.items_count ?? 0),
  subtotal: Number(row.subtotal ?? 0),
  total: Number(row.total ?? 0),
  has_quote: Boolean(row.has_quote),
  created_at: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  updated_at: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  items,
});

const mapItem = (row: any): OrderItem => ({
  id: Number(row.id),
  product_id: Number(row.product_id),
  product_name: String(row.product_name),
  category_id: row.category_id === null || row.category_id === undefined ? null : Number(row.category_id),
  quantity: Number(row.quantity),
  unit_price: Number(row.unit_price ?? 0),
  line_total: Number(row.line_total ?? 0),
  price_on_request: Boolean(row.price_on_request),
});
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function getOrderByNumber(number: string): Promise<Order | null> {
  const cleaned = number.trim().toUpperCase().slice(0, 20);
  if (!/^[A-Z0-9-]{4,20}$/.test(cleaned)) return null;
  try {
    const orderRows = await queryWebsite<RowDataPacket>(
      `SELECT * FROM orders WHERE order_number = ? LIMIT 1`,
      [cleaned],
    );
    if (!orderRows[0]) return null;
    const itemRows = await queryWebsite<RowDataPacket>(
      `SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC`,
      [orderRows[0].id],
    );
    return mapOrder(
      orderRows[0],
      itemRows.map(mapItem),
    );
  } catch (error) {
    console.error("[orders] getOrderByNumber failed:", (error as Error).message);
    return null;
  }
}

export type OrderListOptions = {
  limit?: number;
  status?: OrderStatus | "all";
  /** Matches order number, customer name, phone or e-mail. */
  q?: string;
};

export async function listOrders(options: OrderListOptions = {}): Promise<Order[]> {
  const limit = Math.min(Math.max(options.limit ?? 60, 1), 200);
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (options.status && options.status !== "all") {
    clauses.push("status = ?");
    params.push(options.status);
  }
  const term = (options.q ?? "").trim().slice(0, 80);
  if (term) {
    const like = `%${term.replace(/[\\%_]/g, (match) => `\\${match}`)}%`;
    clauses.push("(order_number LIKE ? OR customer_name LIKE ? OR phone LIKE ? OR email LIKE ?)");
    params.push(like, like, like, like);
  }
  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";

  try {
    const orderRows = await queryWebsite<RowDataPacket>(
      `SELECT * FROM orders ${where} ORDER BY created_at DESC, id DESC LIMIT ?`,
      [...params, limit],
    );
    if (orderRows.length === 0) return [];
    const ids = orderRows.map((row) => Number(row.id));
    const itemRows = await queryWebsite<RowDataPacket>(
      `SELECT * FROM order_items WHERE order_id IN (?) ORDER BY id ASC`,
      [ids],
    );
    const grouped = new Map<number, OrderItem[]>();
    for (const row of itemRows) {
      const key = Number(row.order_id);
      const list = grouped.get(key) ?? [];
      list.push(mapItem(row));
      grouped.set(key, list);
    }
    return orderRows.map((row) => mapOrder(row, grouped.get(Number(row.id)) ?? []));
  } catch (error) {
    console.error("[orders] listOrders failed:", (error as Error).message);
    return [];
  }
}

/** Order history of a customer account, newest first. */
export async function listOrdersByAccount(accountId: number, limit = 50): Promise<Order[]> {
  const cap = Math.min(Math.max(limit, 1), 200);
  try {
    if (!(await ensureAccountSchema())) return [];
    const orderRows = await queryWebsite<RowDataPacket>(
      `SELECT * FROM orders WHERE account_id = ? ORDER BY created_at DESC, id DESC LIMIT ?`,
      [accountId, cap],
    );
    if (orderRows.length === 0) return [];
    const ids = orderRows.map((row) => Number(row.id));
    const itemRows = await queryWebsite<RowDataPacket>(
      `SELECT * FROM order_items WHERE order_id IN (?) ORDER BY id ASC`,
      [ids],
    );
    const grouped = new Map<number, OrderItem[]>();
    for (const row of itemRows) {
      const key = Number(row.order_id);
      const list = grouped.get(key) ?? [];
      list.push(mapItem(row));
      grouped.set(key, list);
    }
    return orderRows.map((row) => mapOrder(row, grouped.get(Number(row.id)) ?? []));
  } catch (error) {
    if (!isConnectionFailure(error)) {
      console.error("[orders] listOrdersByAccount failed:", (error as Error).message);
    }
    return [];
  }
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<boolean> {
  if (!ORDER_STATUSES.includes(status)) return false;
  try {
    await queryWebsite(`UPDATE orders SET status = ? WHERE id = ?`, [status, id]);
    return true;
  } catch (error) {
    console.error("[orders] updateOrderStatus failed:", (error as Error).message);
    return false;
  }
}

export type OrdersOverview = {
  total: number;
  pending: number;
  revenue: number;
  byStatus: Record<OrderStatus, number>;
};

const emptyStatusCounts = (): Record<OrderStatus, number> => ({
  pending: 0,
  confirmed: 0,
  ready: 0,
  completed: 0,
  cancelled: 0,
});

export async function getOrdersOverview(): Promise<OrdersOverview> {
  try {
    const [rows, statusRows] = await Promise.all([
      queryWebsite<RowDataPacket & { total: number; pending: number; revenue: number }>(
        `SELECT COUNT(*) AS total,
                COALESCE(SUM(status = 'pending'), 0) AS pending,
                COALESCE(SUM(CASE WHEN status <> 'cancelled' THEN subtotal ELSE 0 END), 0) AS revenue
         FROM orders`,
      ),
      queryWebsite<RowDataPacket & { status: string; total: number }>(
        `SELECT status, COUNT(*) AS total FROM orders GROUP BY status`,
      ),
    ]);
    const byStatus = emptyStatusCounts();
    for (const row of statusRows) {
      const key = String(row.status) as OrderStatus;
      if (key in byStatus) byStatus[key] = Number(row.total ?? 0);
    }
    return {
      total: Number(rows[0]?.total ?? 0),
      pending: Number(rows[0]?.pending ?? 0),
      revenue: Number(rows[0]?.revenue ?? 0),
      byStatus,
    };
  } catch {
    return { total: 0, pending: 0, revenue: 0, byStatus: emptyStatusCounts() };
  }
}

/* --------------------------------------------------------------- messages -- */

export type ContactDraft = { name: string; contact: string; message: string };

export function validateContactPayload(
  payload: unknown,
): { ok: true; draft: ContactDraft } | { ok: false; fields: Partial<Record<keyof ContactDraft, string>> } {
  const raw = asRecord(payload);
  const fields: Partial<Record<keyof ContactDraft, string>> = {};
  const name = asText(raw.name);
  const contact = asText(raw.contact);
  const message = asText(raw.message);
  if (name.length < 2) fields.name = "too_short";
  if (name.length > 120) fields.name = "too_long";
  if (contact.length < 5) fields.contact = "invalid";
  if (contact.length > 160) fields.contact = "too_long";
  if (message.length < 5) fields.message = "too_short";
  if (message.length > 2000) fields.message = "too_long";
  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, draft: { name, contact, message } };
}

export async function saveContactMessage(
  draft: ContactDraft,
): Promise<"ok" | "unavailable" | "failed"> {
  try {
    await queryWebsite(
      `INSERT INTO contact_messages (name, contact, message) VALUES (?, ?, ?)`,
      [draft.name, draft.contact, draft.message],
    );
    return "ok";
  } catch (error) {
    if (isConnectionFailure(error)) return "unavailable";
    console.error("[contact] saveContactMessage failed:", (error as Error).message);
    return "failed";
  }
}
