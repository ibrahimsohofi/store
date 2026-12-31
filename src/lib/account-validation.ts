/**
 * Customer account validation, password hashing and session-token helpers.
 *
 * Pure module (no database, no Next request APIs) so it can be unit-tested with `bun test`.
 * Passwords are hashed with scrypt (per-account random salt); session tokens are random and only
 * their SHA-256 hash is stored in the database.
 */
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

/* ------------------------------------------------------------- constants -- */

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^[+0-9][0-9 ().-]{5,23}$/;

export const NAME_MIN = 2;
export const NAME_MAX = 120;
export const EMAIL_MAX = 160;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

/* ---------------------------------------------------------------- codes -- */

/** Field error codes; the UI translates them with `account.field.<code>`. */
export type FieldCode = "required" | "invalid" | "weak" | "mismatch" | "terms";

/* ------------------------------------------------------------- normalise -- */

export const normaliseEmail = (value: string): string => value.trim().toLowerCase();
export const normaliseName = (value: string): string => value.trim().replace(/\s+/g, " ");
export const normalisePhone = (value: string): string => value.trim();
export const normaliseText = (value: string): string => value.trim();

/* ------------------------------------------------------------- password -- */

const SCRYPT_PREFIX = "scrypt";
const KEY_LENGTH = 64;

/** scrypt hash: `scrypt$<saltHex>$<hashHex>`. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scrypt(password.normalize("NFKC"), salt, KEY_LENGTH);
  return `${SCRYPT_PREFIX}$${salt.toString("hex")}$${derived.toString("hex")}`;
}

/** Constant-time verification of a password against a stored hash. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== SCRYPT_PREFIX) return false;
  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  if (salt.length === 0 || expected.length !== KEY_LENGTH) return false;
  const derived = await scrypt(password.normalize("NFKC"), salt, KEY_LENGTH);
  return timingSafeEqual(derived, expected);
}

/** Password policy: 8–128 characters, at least one letter and one digit. */
export function isStrongPassword(password: string): boolean {
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) return false;
  return /\p{L}/u.test(password) && /\d/.test(password);
}

/* ------------------------------------------------------------- sessions -- */

/** Random opaque session token (base64url, 32 bytes). */
export function newSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Only this hash is persisted (`sessions.token_hash`). */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/* -------------------------------------------------------------- sign up -- */

export type SignupInput = {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  confirm: string;
  terms: boolean;
};

export type SignupField = "fullName" | "phone" | "email" | "password" | "confirm" | "terms";
export type SignupValue = {
  fullName: string;
  phone: string;
  email: string;
  password: string;
};

export type SignupResult =
  | { ok: true; value: SignupValue }
  | { ok: false; fields: Partial<Record<SignupField, FieldCode>> };

export function validateSignup(input: SignupInput): SignupResult {
  const fields: Partial<Record<SignupField, FieldCode>> = {};

  const fullName = normaliseName(input.fullName);
  if (fullName === "") fields.fullName = "required";
  else if (fullName.length < NAME_MIN || fullName.length > NAME_MAX) fields.fullName = "invalid";

  const phone = normalisePhone(input.phone);
  if (phone === "") fields.phone = "required";
  else if (!PHONE_RE.test(phone)) fields.phone = "invalid";

  const email = normaliseEmail(input.email);
  if (email === "") fields.email = "required";
  else if (!EMAIL_RE.test(email) || email.length > EMAIL_MAX) fields.email = "invalid";

  if (input.password === "") fields.password = "required";
  else if (!isStrongPassword(input.password)) fields.password = "weak";

  if (input.confirm === "") fields.confirm = "required";
  else if (input.confirm !== input.password) fields.confirm = "mismatch";

  if (!input.terms) fields.terms = "terms";

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, value: { fullName, phone, email, password: input.password } };
}

/* ---------------------------------------------------------------- login -- */

export type LoginInput = { email: string; password: string };
export type LoginField = "email" | "password";
export type LoginResult =
  | { ok: true; value: { email: string; password: string } }
  | { ok: false; fields: Partial<Record<LoginField, FieldCode>> };

export function validateLogin(input: LoginInput): LoginResult {
  const fields: Partial<Record<LoginField, FieldCode>> = {};
  const email = normaliseEmail(input.email);
  if (email === "") fields.email = "required";
  else if (!EMAIL_RE.test(email)) fields.email = "invalid";
  if (input.password === "") fields.password = "required";
  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, value: { email, password: input.password } };
}

/* -------------------------------------------------------------- profile -- */

export type ProfileInput = {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  deliveryMethod: string;
};

export type ProfileField = "fullName" | "phone" | "city" | "address" | "deliveryMethod";
export type ProfileResult =
  | {
      ok: true;
      value: {
        fullName: string;
        phone: string;
        city: string | null;
        address: string | null;
        deliveryMethod: "pickup" | "delivery";
      };
    }
  | { ok: false; fields: Partial<Record<ProfileField, FieldCode>> };

export function validateProfile(input: ProfileInput): ProfileResult {
  const fields: Partial<Record<ProfileField, FieldCode>> = {};

  const fullName = normaliseName(input.fullName);
  if (fullName === "") fields.fullName = "required";
  else if (fullName.length < NAME_MIN || fullName.length > NAME_MAX) fields.fullName = "invalid";

  const phone = normalisePhone(input.phone);
  if (phone === "") fields.phone = "required";
  else if (!PHONE_RE.test(phone)) fields.phone = "invalid";

  const city = normaliseText(input.city);
  if (city.length > 120) fields.city = "invalid";

  const address = normaliseText(input.address);
  if (address.length > 255) fields.address = "invalid";

  const deliveryMethod = input.deliveryMethod === "delivery" ? "delivery" : "pickup";

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return {
    ok: true,
    value: {
      fullName,
      phone,
      city: city === "" ? null : city,
      address: address === "" ? null : address,
      deliveryMethod,
    },
  };
}

/* --------------------------------------------------------------- next url -- */

/**
 * Only same-site paths are accepted after a login/signup (`?next=`), never an external URL.
 */
export function safeNextPath(value: string | null | undefined, fallback = "/compte"): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (trimmed === "" || trimmed.length > 300) return fallback;
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  if (trimmed.includes("\\") || /[\u0000-\u001f]/.test(trimmed)) return fallback;
  if (trimmed.startsWith("/connexion") || trimmed.startsWith("/inscription")) return fallback;
  return trimmed;
}
