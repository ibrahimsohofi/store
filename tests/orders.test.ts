import { describe, expect, test } from "bun:test";
import { validateContactPayload, validateOrderPayload } from "@/lib/orders";

const basePickup = {
  items: [{ id: 558, quantity: 2 }],
  customerName: "Client Test",
  phone: "0612345678",
  email: "client@example.com",
  city: "Rabat",
  address: "",
  deliveryMethod: "pickup",
  notes: "",
};

describe("validateOrderPayload", () => {
  test("accepts a valid pickup order", () => {
    const result = validateOrderPayload(basePickup);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.draft.items).toEqual([{ id: 558, quantity: 2 }]);
      expect(result.draft.deliveryMethod).toBe("pickup");
    }
  });

  test("merges duplicate lines and caps quantities at 99", () => {
    const result = validateOrderPayload({
      ...basePickup,
      items: [
        { id: 558, quantity: 60 },
        { id: 558, quantity: 80 },
        { id: 94, quantity: 1 },
      ],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.draft.items).toEqual([
        { id: 558, quantity: 99 },
        { id: 94, quantity: 1 },
      ]);
    }
  });

  test("rejects an empty cart and invalid rows", () => {
    const empty = validateOrderPayload({ ...basePickup, items: [] });
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.fields.items).toBe("empty_cart");

    const invalid = validateOrderPayload({
      ...basePickup,
      items: [{ id: "not-a-number", quantity: 1 }, { id: 94, quantity: 0 }],
    });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.fields.items).toBe("empty_cart");
  });

  test("requires city and address for delivery", () => {
    const result = validateOrderPayload({
      ...basePickup,
      deliveryMethod: "delivery",
      city: "",
      address: "",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fields.city).toBe("required");
      expect(result.fields.address).toBe("required");
    }
  });

  test("validates contact fields", () => {
    const result = validateOrderPayload({
      ...basePickup,
      customerName: "A",
      phone: "abc",
      email: "nope",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fields.customerName).toBe("too_short");
      expect(result.fields.phone).toBe("invalid");
      expect(result.fields.email).toBe("invalid");
    }
  });

  test("accepts empty email and caps long notes", () => {
    const noEmail = validateOrderPayload({ ...basePickup, email: "" });
    expect(noEmail.ok).toBe(true);

    const longNotes = validateOrderPayload({ ...basePickup, notes: "x".repeat(501) });
    expect(longNotes.ok).toBe(false);
    if (!longNotes.ok) expect(longNotes.fields.notes).toBe("too_long");
  });

  test("defaults unknown delivery methods to pickup", () => {
    const result = validateOrderPayload({ ...basePickup, deliveryMethod: "drone" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.draft.deliveryMethod).toBe("pickup");
  });
});

describe("validateContactPayload", () => {
  test("accepts a complete message", () => {
    const result = validateContactPayload({
      name: "Client",
      contact: "0612345678",
      message: "Avez-vous des perceuses sans fil ?",
    });
    expect(result.ok).toBe(true);
  });

  test("reports short or missing fields", () => {
    const result = validateContactPayload({ name: "C", contact: "12", message: "hi" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fields.name).toBe("too_short");
      expect(result.fields.contact).toBe("invalid");
      expect(result.fields.message).toBe("too_short");
    }
  });

  test("rejects oversized messages", () => {
    const result = validateContactPayload({
      name: "Client",
      contact: "0612345678",
      message: "x".repeat(2001),
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fields.message).toBe("too_long");
  });
});
