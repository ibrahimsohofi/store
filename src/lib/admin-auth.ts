import { createHash } from "node:crypto";
import { cookies } from "next/headers";

/** Lightweight shop-staff gate for the order inbox (/admin). Override ADMIN_PASSCODE in .env. */
export const ADMIN_COOKIE = "sb_admin";
export const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || "sohofi-brico";

export const hashPasscode = (value: string): string =>
  createHash("sha256").update(`sohofi-brico::${value}`).digest("hex");

export async function isAdmin(): Promise<boolean> {
  try {
    const store = await cookies();
    return store.get(ADMIN_COOKIE)?.value === hashPasscode(ADMIN_PASSCODE);
  } catch {
    return false;
  }
}
