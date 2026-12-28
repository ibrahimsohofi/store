import type { Lang } from "@/lib/i18n";

/** Products whose selling price was never filled in (1,00 DH or less) are quoted by the shop. */
export const PRICE_ON_REQUEST_MAX = 1;

export const isPriceOnRequest = (price: number | null | undefined): boolean =>
  price === null || price === undefined || Number(price) <= PRICE_ON_REQUEST_MAX;

/** "Prix sur demande" products still exist, they are simply not priced online. */
export const isPriced = (price: number | null | undefined): boolean => !isPriceOnRequest(price);

export function formatPrice(value: number | null | undefined, lang: Lang): string {
  if (isPriceOnRequest(value)) {
    return lang === "ar" ? "السعر عند الطلب" : "Prix sur demande";
  }
  const amount = Number(value);
  const fractionDigits = Number.isInteger(amount) ? 0 : 2;
  try {
    return new Intl.NumberFormat(lang === "ar" ? "ar-MA" : "fr-FR", {
      style: "currency",
      currency: "MAD",
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(amount);
  } catch {
    return `${amount.toFixed(fractionDigits)} MAD`;
  }
}

export function formatPriceNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export function formatNumber(value: number, lang: Lang): string {
  try {
    return new Intl.NumberFormat(lang === "ar" ? "ar-MA" : "fr-FR").format(value);
  } catch {
    return String(value);
  }
}

export function formatDate(value: string | Date, lang: Lang, withTime = false): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(lang === "ar" ? "ar-MA" : "fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export type StockState = "in" | "low" | "out";

export function stockState(product: {
  remaining_stock: number | null | undefined;
  min_stock_level?: number | null | undefined;
}): StockState {
  const stock = Number(product.remaining_stock ?? 0);
  const min = Number(product.min_stock_level ?? 10);
  if (stock <= 0) return "out";
  if (stock <= min) return "low";
  return "in";
}

/** Reference label of a product, e.g. "Réf. 4310" / "مرجع 4310". */
export function refLabel(id: number, lang: Lang): string {
  return lang === "ar" ? `مرجع ${id}` : `Réf. ${id}`;
}
