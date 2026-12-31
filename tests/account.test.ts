import { describe, expect, test } from "bun:test";
import {
  hashPassword,
  hashToken,
  isStrongPassword,
  newSessionToken,
  safeNextPath,
  validateLogin,
  validateProfile,
  validateSignup,
  verifyPassword,
} from "../src/lib/account-validation";

describe("password hashing", () => {
  test("hash then verify round-trips and salts every hash", async () => {
    const a = await hashPassword("Essai1234");
    const b = await hashPassword("Essai1234");
    expect(a).not.toBe(b);
    expect(a.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("Essai1234", a)).toBe(true);
    expect(await verifyPassword("essai1234", a)).toBe(false);
  });

  test("verify rejects malformed stored hashes", async () => {
    expect(await verifyPassword("Essai1234", "")).toBe(false);
    expect(await verifyPassword("Essai1234", "plain-text")).toBe(false);
    expect(await verifyPassword("Essai1234", "scrypt$00$00")).toBe(false);
  });

  test("password policy needs a letter and a digit", () => {
    expect(isStrongPassword("Essai1234")).toBe(true);
    expect(isStrongPassword("motdepasse")).toBe(false);
    expect(isStrongPassword("12345678")).toBe(false);
    expect(isStrongPassword("Ess1")).toBe(false);
    expect(isStrongPassword("a1" + "x".repeat(130))).toBe(false);
  });
});

describe("session tokens", () => {
  test("tokens are unique and only their sha256 is stored", () => {
    const one = newSessionToken();
    const two = newSessionToken();
    expect(one).not.toBe(two);
    expect(one.length).toBeGreaterThan(30);
    const hash = hashToken(one);
    expect(hash).toHaveLength(64);
    expect(hash).not.toBe(one);
    expect(hashToken(one)).toBe(hash);
  });
});

describe("validateSignup", () => {
  const valid = {
    fullName: "  Salma   Idrissi ",
    phone: "0612345678",
    email: "Salma@Example.com",
    password: "Essai1234",
    confirm: "Essai1234",
    terms: true,
  };

  test("normalises a valid signup", () => {
    const result = validateSignup(valid);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.fullName).toBe("Salma Idrissi");
      expect(result.value.email).toBe("salma@example.com");
    }
  });

  test("reports every missing field", () => {
    const result = validateSignup({
      fullName: "",
      phone: "",
      email: "",
      password: "",
      confirm: "",
      terms: false,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fields).toEqual({
        fullName: "required",
        phone: "required",
        email: "required",
        password: "required",
        confirm: "required",
        terms: "terms",
      });
    }
  });

  test("flags weak password, mismatch and bad email", () => {
    const result = validateSignup({
      ...valid,
      email: "pas-un-email",
      password: "motdepasse",
      confirm: "autre-chose",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fields.email).toBe("invalid");
      expect(result.fields.password).toBe("weak");
      expect(result.fields.confirm).toBe("mismatch");
    }
  });
});

describe("validateLogin", () => {
  test("normalises the e-mail and rejects empty fields", () => {
    const ok = validateLogin({ email: " Salma@Example.com ", password: "x" });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.value.email).toBe("salma@example.com");

    const bad = validateLogin({ email: "", password: "" });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.fields).toEqual({ email: "required", password: "required" });

    const invalid = validateLogin({ email: "nope", password: "x" });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.fields.email).toBe("invalid");
  });
});

describe("validateProfile", () => {
  test("turns blank optional fields into null and defaults delivery", () => {
    const result = validateProfile({
      fullName: "Salma Idrissi",
      phone: "0612345678",
      city: "  ",
      address: "",
      deliveryMethod: "drone",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.city).toBeNull();
      expect(result.value.address).toBeNull();
      expect(result.value.deliveryMethod).toBe("pickup");
    }
  });

  test("keeps delivery and rejects oversized address", () => {
    const kept = validateProfile({
      fullName: "Salma Idrissi",
      phone: "0612345678",
      city: "Rabat",
      address: "12 rue des Essais",
      deliveryMethod: "delivery",
    });
    expect(kept.ok).toBe(true);
    if (kept.ok) {
      expect(kept.value.city).toBe("Rabat");
      expect(kept.value.deliveryMethod).toBe("delivery");
    }

    const tooLong = validateProfile({
      fullName: "Salma Idrissi",
      phone: "0612345678",
      city: "Rabat",
      address: "x".repeat(256),
      deliveryMethod: "pickup",
    });
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) expect(tooLong.fields.address).toBe("invalid");
  });
});

describe("safeNextPath", () => {
  test("keeps same-site paths and drops everything else", () => {
    expect(safeNextPath("/compte/commandes")).toBe("/compte/commandes");
    expect(safeNextPath("/commande")).toBe("/commande");
    expect(safeNextPath("")).toBe("/compte");
    expect(safeNextPath(null)).toBe("/compte");
    expect(safeNextPath("https://evil.example")).toBe("/compte");
    expect(safeNextPath("//evil.example")).toBe("/compte");
    expect(safeNextPath("/\\evil")).toBe("/compte");
    expect(safeNextPath("/connexion")).toBe("/compte");
    expect(safeNextPath("/inscription?next=/compte")).toBe("/compte");
    expect(safeNextPath("/" + "a".repeat(400))).toBe("/compte");
    expect(safeNextPath("/commande", "/")).toBe("/commande");
  });
});
