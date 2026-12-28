import { describe, expect, test } from "bun:test";
import {
  formatNumber,
  formatPrice,
  isPriceOnRequest,
  refLabel,
  stockState,
} from "@/lib/format";

describe("isPriceOnRequest", () => {
  test("treats missing and <= 1 DH prices as quote-only", () => {
    expect(isPriceOnRequest(null)).toBe(true);
    expect(isPriceOnRequest(undefined)).toBe(true);
    expect(isPriceOnRequest(0)).toBe(true);
    expect(isPriceOnRequest(1)).toBe(true);
    expect(isPriceOnRequest(1.5)).toBe(false);
    expect(isPriceOnRequest(270)).toBe(false);
  });
});

describe("formatPrice", () => {
  test("formats whole dirhams without decimals in French", () => {
    const formatted = formatPrice(270, "fr");
    expect(formatted).toContain("270");
    expect(formatted).toContain("MAD");
    expect(formatted).not.toContain(",");
  });

  test("keeps two decimals for fractional prices", () => {
    const formatted = formatPrice(12.5, "fr");
    expect(formatted).toContain("12,50");
  });

  test("returns the localized quote label instead of a price", () => {
    expect(formatPrice(null, "fr")).toBe("Prix sur demande");
    expect(formatPrice(1, "fr")).toBe("Prix sur demande");
    expect(formatPrice(null, "ar")).toBe("السعر عند الطلب");
  });

  test("uses Arabic numerals/currency for Arabic", () => {
    const formatted = formatPrice(270, "ar");
    expect(formatted).toContain("د.م.");
  });
});

describe("formatNumber", () => {
  test("groups thousands", () => {
    expect(formatNumber(4672, "fr").replace(/\s|\u00a0|\u202f/g, " ")).toBe("4 672");
  });
});

describe("stockState", () => {
  test("out of stock", () => {
    expect(stockState({ remaining_stock: 0, min_stock_level: 10 })).toBe("out");
    expect(stockState({ remaining_stock: null, min_stock_level: 10 })).toBe("out");
  });

  test("low stock at or below the threshold", () => {
    expect(stockState({ remaining_stock: 10, min_stock_level: 10 })).toBe("low");
    expect(stockState({ remaining_stock: 3, min_stock_level: 10 })).toBe("low");
    expect(stockState({ remaining_stock: 2, min_stock_level: undefined })).toBe("low");
  });

  test("in stock above the threshold", () => {
    expect(stockState({ remaining_stock: 11, min_stock_level: 10 })).toBe("in");
    expect(stockState({ remaining_stock: 17, min_stock_level: null })).toBe("in");
  });
});

describe("refLabel", () => {
  test("localized reference label", () => {
    expect(refLabel(558, "fr")).toBe("Réf. 558");
    expect(refLabel(558, "ar")).toBe("مرجع 558");
  });
});
