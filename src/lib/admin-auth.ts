import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/** Lightweight shop-staff gate for the order inbox (/admin). Override ADMIN_PASSCODE in .env. */
export const ADMIN_COOKIE = "sb_admin";

const configuredPasscode = process.env.ADMIN_PASSCODE?.trim();
const DEV_FALLBACK_PASSCODE = "sohofi-brico";

/**
 * In production the gate only works with a passcode from the environment: if the deployment has
 * no ADMIN_PASSCODE, the inbox is locked instead of silently using the published default.
 */
export const ADMIN_PASSCODE =
  configuredPasscode || (process.env.NODE_ENV === "production" ? "" : DEV_FALLBACK_PASSCODE);

export const ADMIN_PASSCODE_READY = ADMIN_PASSCODE !== "";

export const hashPasscode = (value: string): string =>
  createHash("sha256").update(`sohofi-brico::${value}`).digest("hex");

/** Constant-time comparison against the configured passcode. */
export function checkPasscode(candidate: string): boolean {
  if (!ADMIN_PASSCODE_READY) return false;
  const a = createHash("sha256").update(candidate).digest();
  const b = createHash("sha256").update(ADMIN_PASSCODE).digest();
  return timingSafeEqual(a, b);
}

export async function isAdmin(): Promise<boolean> {
  if (!ADMIN_PASSCODE_READY) return false;
  try {
    const store = await cookies();
    return store.get(ADMIN_COOKIE)?.value === hashPasscode(ADMIN_PASSCODE);
  } catch {
    return false;
  }
}
