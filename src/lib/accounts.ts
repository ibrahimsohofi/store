/**
 * Customer accounts: registration, login, cookie sessions and profile updates.
 *
 * Stored in the website database (`sohofibrico_website.accounts` / `.sessions`), next to orders.
 * The session cookie (`sb_session`) holds a random token; the database only keeps its SHA-256 hash,
 * so a leaked database dump cannot be replayed as a live session.
 */
import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { ensureAccountSchema } from "@/lib/account-schema";
import { hashPassword, hashToken, verifyPassword } from "@/lib/account-validation";
import { isConnectionFailure, queryWebsite, websitePool } from "@/lib/db";
import type { DeliveryMethod } from "@/lib/order-statuses";

export const SESSION_COOKIE = "sb_session";
export const SESSION_DAYS = 30;

export type Account = {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  city: string | null;
  address: string | null;
  deliveryMethod: DeliveryMethod;
  createdAt: string;
};

/** Serializable subset handed to the header / client components. */
export type AccountSummary = { name: string; email: string };

type AccountRow = RowDataPacket & {
  id: number;
  full_name: string;
  phone: string;
  email: string;
  city: string | null;
  address: string | null;
  delivery_method: string;
  created_at: string | Date;
};

const str = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

const mapAccount = (row: AccountRow): Account => ({
  id: Number(row.id),
  fullName: String(row.full_name ?? ""),
  phone: String(row.phone ?? ""),
  email: String(row.email ?? ""),
  city: str(row.city),
  address: str(row.address),
  deliveryMethod: row.delivery_method === "delivery" ? "delivery" : "pickup",
  createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
});

export const accountSummary = (account: Account): AccountSummary => ({
  name: account.fullName,
  email: account.email,
});

/* ----------------------------------------------------------- registration -- */

export type RegisterResult =
  | { ok: true; account: Account }
  | { ok: false; error: "email_taken" | "unavailable" | "server" };

export async function registerAccount(input: {
  fullName: string;
  phone: string;
  email: string;
  password: string;
}): Promise<RegisterResult> {
  try {
    if (!(await ensureAccountSchema())) return { ok: false, error: "unavailable" };

    const existing = await queryWebsite<RowDataPacket>(
      "SELECT id FROM accounts WHERE email = ? LIMIT 1",
      [input.email],
    );
    if (existing[0]) return { ok: false, error: "email_taken" };

    const passwordHash = await hashPassword(input.password);
    const [result] = await websitePool().query<ResultSetHeader>(
      `INSERT INTO accounts (full_name, phone, email, password_hash) VALUES (?, ?, ?, ?)`,
      [input.fullName, input.phone, input.email, passwordHash],
    );
    const account = await getAccountById(Number(result.insertId));
    return account ? { ok: true, account } : { ok: false, error: "server" };
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "ER_DUP_ENTRY") return { ok: false, error: "email_taken" };
    if (isConnectionFailure(error)) return { ok: false, error: "unavailable" };
    console.error("[accounts] registerAccount failed:", (error as Error).message);
    return { ok: false, error: "server" };
  }
}

async function getAccountById(id: number): Promise<Account | null> {
  try {
    const rows = await queryWebsite<AccountRow>("SELECT * FROM accounts WHERE id = ? LIMIT 1", [id]);
    return rows[0] ? mapAccount(rows[0]) : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ login -- */

/**
 * Checks e-mail + password. The same "invalid" answer is returned for an unknown e-mail and a wrong
 * password so the form cannot be used to enumerate accounts.
 */
export async function verifyCredentials(email: string, password: string): Promise<Account | null> {
  try {
    if (!(await ensureAccountSchema())) return null;
    const rows = await queryWebsite<AccountRow & { password_hash: string }>(
      "SELECT * FROM accounts WHERE email = ? LIMIT 1",
      [email],
    );
    const row = rows[0];
    if (!row) {
      // Spend the same time as a real verification so unknown e-mails are not detected by timing.
      await verifyPassword(password, "scrypt$00$" + "00".repeat(64));
      return null;
    }
    const valid = await verifyPassword(password, String(row.password_hash ?? ""));
    return valid ? mapAccount(row) : null;
  } catch (error) {
    if (!isConnectionFailure(error)) {
      console.error("[accounts] verifyCredentials failed:", (error as Error).message);
    }
    return null;
  }
}

/* ---------------------------------------------------------------- session -- */

/** Creates a session row and sets the `sb_session` cookie. */
export async function startSession(accountId: number): Promise<boolean> {
  try {
    if (!(await ensureAccountSchema())) return false;
    const token = randomBytes(32).toString("base64url");
    const agent = (await headers()).get("user-agent")?.slice(0, 250) ?? null;

    // Housekeeping: drop this account's expired sessions before adding a new one.
    await queryWebsite("DELETE FROM sessions WHERE expires_at < NOW()");
    await queryWebsite(
      `INSERT INTO sessions (account_id, token_hash, user_agent, expires_at)
       VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))`,
      [accountId, hashToken(token), agent, SESSION_DAYS],
    );

    const store = await cookies();
    store.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: SESSION_DAYS * 24 * 60 * 60,
    });
    return true;
  } catch (error) {
    console.error("[accounts] startSession failed:", (error as Error).message);
    return false;
  }
}

/** Deletes the current session row (if any) and clears the cookie. */
export async function endSession(): Promise<void> {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (token) {
      await queryWebsite("DELETE FROM sessions WHERE token_hash = ?", [hashToken(token)]);
    }
  } catch {
    /* database down: the cookie is cleared below anyway */
  }
  try {
    (await cookies()).delete(SESSION_COOKIE);
  } catch {
    /* outside a request context */
  }
}

async function currentToken(): Promise<string | null> {
  try {
    return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
  } catch {
    return null;
  }
}

/** The logged-in customer, or null (guest, expired session, database unreachable). */
export async function getCurrentAccount(): Promise<Account | null> {
  const token = await currentToken();
  if (!token) return null;
  try {
    if (!(await ensureAccountSchema())) return null;
    const rows = await queryWebsite<AccountRow>(
      `SELECT a.* FROM sessions s
       JOIN accounts a ON a.id = s.account_id
       WHERE s.token_hash = ? AND s.expires_at > NOW()
       LIMIT 1`,
      [hashToken(token)],
    );
    return rows[0] ? mapAccount(rows[0]) : null;
  } catch {
    return null;
  }
}

/** Server-component guard: redirects guests to the login page with a `?next=` back link. */
export async function requireAccount(next?: string): Promise<Account> {
  const account = await getCurrentAccount();
  if (!account) {
    const target = next ? `/connexion?next=${encodeURIComponent(next)}` : "/connexion";
    redirect(target);
  }
  return account;
}

/* ---------------------------------------------------------------- profile -- */

export type AccountUpdateResult = { ok: true } | { ok: false; error: "unavailable" | "server" };

export async function updateAccountProfile(
  accountId: number,
  data: { fullName: string; phone: string; city: string | null; address: string | null; deliveryMethod: DeliveryMethod },
): Promise<AccountUpdateResult> {
  try {
    if (!(await ensureAccountSchema())) return { ok: false, error: "unavailable" };
    await queryWebsite(
      `UPDATE accounts SET full_name = ?, phone = ?, city = ?, address = ?, delivery_method = ? WHERE id = ?`,
      [data.fullName, data.phone, data.city, data.address, data.deliveryMethod, accountId],
    );
    return { ok: true };
  } catch (error) {
    if (isConnectionFailure(error)) return { ok: false, error: "unavailable" };
    console.error("[accounts] updateAccountProfile failed:", (error as Error).message);
    return { ok: false, error: "server" };
  }
}

export type PasswordResult =
  | { ok: true }
  | { ok: false; error: "wrong_password" | "unavailable" | "server" };

export async function changeAccountPassword(
  accountId: number,
  currentPassword: string,
  newPassword: string,
): Promise<PasswordResult> {
  try {
    if (!(await ensureAccountSchema())) return { ok: false, error: "unavailable" };
    const rows = await queryWebsite<RowDataPacket & { password_hash: string }>(
      "SELECT password_hash FROM accounts WHERE id = ? LIMIT 1",
      [accountId],
    );
    const stored = rows[0] ? String(rows[0].password_hash ?? "") : "";
    if (!stored || !(await verifyPassword(currentPassword, stored))) {
      return { ok: false, error: "wrong_password" };
    }
    const passwordHash = await hashPassword(newPassword);
    await queryWebsite("UPDATE accounts SET password_hash = ? WHERE id = ?", [passwordHash, accountId]);

    // Sign the account out of every other device, keep the current session alive.
    const token = await currentToken();
    if (token) {
      await queryWebsite("DELETE FROM sessions WHERE account_id = ? AND token_hash <> ?", [
        accountId,
        hashToken(token),
      ]);
    } else {
      await queryWebsite("DELETE FROM sessions WHERE account_id = ?", [accountId]);
    }
    return { ok: true };
  } catch (error) {
    if (isConnectionFailure(error)) return { ok: false, error: "unavailable" };
    console.error("[accounts] changeAccountPassword failed:", (error as Error).message);
    return { ok: false, error: "server" };
  }
}
