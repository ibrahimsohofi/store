"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  changeAccountPassword,
  endSession,
  getCurrentAccount,
  registerAccount,
  startSession,
  updateAccountProfile,
  verifyCredentials,
} from "@/lib/accounts";
import {
  isStrongPassword,
  safeNextPath,
  validateLogin,
  validateProfile,
  validateSignup,
  type FieldCode,
} from "@/lib/account-validation";
import type { DictionaryKey } from "@/lib/i18n";
import { rateLimit } from "@/lib/rate-limit";

/* The forms translate these codes: `error` / `fields.*` are dictionary keys. */
export type AuthState = {
  error?: DictionaryKey;
  fields?: Partial<Record<string, DictionaryKey>>;
  values?: { fullName?: string; phone?: string; email?: string };
};

export type ProfileState = {
  error?: DictionaryKey;
  fields?: Partial<Record<string, DictionaryKey>>;
  done?: boolean;
};

const fieldKey = (code: FieldCode): DictionaryKey => `account.field.${code}` as DictionaryKey;

async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return h.get("x-real-ip")?.trim() || h.get("cf-connecting-ip")?.trim() || "local";
}

/* ------------------------------------------------------------------ login -- */

const LOGIN_LIMIT = 10;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const values = { email: email.trim() };

  const limit = rateLimit(`login:${await clientIp()}`, LOGIN_LIMIT, LOGIN_WINDOW_MS);
  if (!limit.ok) return { error: "account.error.rateLimited", values };

  const parsed = validateLogin({ email, password });
  if (!parsed.ok) {
    const fields: Partial<Record<string, DictionaryKey>> = {};
    for (const [field, code] of Object.entries(parsed.fields)) {
      fields[field] = fieldKey(code);
    }
    return { error: "account.error.invalidCredentials", fields, values };
  }

  const account = await verifyCredentials(parsed.value.email, parsed.value.password);
  if (!account) return { error: "account.error.invalidCredentials", values };

  const started = await startSession(account.id);
  if (!started) return { error: "account.error.unavailable", values };

  redirect(safeNextPath(String(formData.get("next") ?? "")));
}

/* ----------------------------------------------------------------- signup -- */

const SIGNUP_LIMIT = 5;
const SIGNUP_WINDOW_MS = 10 * 60 * 1000;

export async function signupAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const fullName = String(formData.get("fullName") ?? "");
  const phone = String(formData.get("phone") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const terms = formData.get("terms") === "on";
  const values = { fullName: fullName.trim(), phone: phone.trim(), email: email.trim() };

  const limit = rateLimit(`signup:${await clientIp()}`, SIGNUP_LIMIT, SIGNUP_WINDOW_MS);
  if (!limit.ok) return { error: "account.error.rateLimited", values };

  const parsed = validateSignup({ fullName, phone, email, password, confirm, terms });
  if (!parsed.ok) {
    const fields: Partial<Record<string, DictionaryKey>> = {};
    for (const [field, code] of Object.entries(parsed.fields)) {
      fields[field] =
        field === "terms" ? "account.error.termsRequired" : fieldKey(code);
    }
    return { fields, values };
  }

  const created = await registerAccount({
    fullName: parsed.value.fullName,
    phone: parsed.value.phone,
    email: parsed.value.email,
    password: parsed.value.password,
  });
  if (!created.ok) {
    if (created.error === "email_taken") {
      return { fields: { email: "account.error.emailTaken" }, values };
    }
    if (created.error === "unavailable") {
      return { error: "account.error.unavailable", values };
    }
    return { error: "account.error.server", values };
  }

  const started = await startSession(created.account.id);
  if (!started) {
    // Account exists but the session could not be stored: send the customer to the login page.
    redirect("/connexion?created=1");
  }

  redirect(safeNextPath(String(formData.get("next") ?? "")));
}

/* ----------------------------------------------------------------- logout -- */

export async function logoutAction(): Promise<void> {
  await endSession();
  revalidatePath("/", "layout");
  redirect("/");
}

/* ---------------------------------------------------------------- profile -- */

export async function updateProfileAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const account = await getCurrentAccount();
  if (!account) redirect("/connexion?next=%2Fcompte%2Fparametres");

  const parsed = validateProfile({
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    city: String(formData.get("city") ?? ""),
    address: String(formData.get("address") ?? ""),
    deliveryMethod: String(formData.get("deliveryMethod") ?? "pickup"),
  });
  if (!parsed.ok) {
    const fields: Partial<Record<string, DictionaryKey>> = {};
    for (const [field, code] of Object.entries(parsed.fields)) fields[field] = fieldKey(code);
    return { fields };
  }

  const result = await updateAccountProfile(account.id, parsed.value);
  if (!result.ok) {
    return {
      error:
        result.error === "unavailable" ? "account.error.unavailable" : "account.error.server",
    };
  }
  revalidatePath("/", "layout");
  return { done: true };
}

/* --------------------------------------------------------------- password -- */

export async function changePasswordAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const account = await getCurrentAccount();
  if (!account) redirect("/connexion?next=%2Fcompte%2Fparametres");

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const fields: Partial<Record<string, DictionaryKey>> = {};
  if (current === "") fields.current = "account.field.required";
  if (next === "") fields.next = "account.field.required";
  else if (!isStrongPassword(next)) fields.next = "account.field.weak";
  if (confirm === "") fields.confirm = "account.field.required";
  else if (confirm !== next) fields.confirm = "account.field.mismatch";
  if (Object.keys(fields).length > 0) return { fields };

  const result = await changeAccountPassword(account.id, current, next);
  if (!result.ok) {
    if (result.error === "wrong_password") {
      return { fields: { current: "account.error.wrongPassword" } };
    }
    return {
      error: result.error === "unavailable" ? "account.error.unavailable" : "account.error.server",
    };
  }
  return { done: true };
}
