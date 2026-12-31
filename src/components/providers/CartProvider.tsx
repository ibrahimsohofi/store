"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartItem = {
  id: number;
  name: string;
  unit: string;
  /** null = price on request (quoted by the shop). */
  price: number | null;
  stock: number;
  categoryId: number | null;
  categoryName: string;
  qty: number;
};

export type CartProductInput = Omit<CartItem, "qty">;

type CartContextValue = {
  items: CartItem[];
  mounted: boolean;
  count: number;
  pricedCount: number;
  subtotal: number;
  hasQuote: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: CartProductInput, qty?: number) => void;
  setQty: (id: number, qty: number) => void;
  removeItem: (id: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export const CART_STORAGE_KEY = "sohofi_cart_v1";

const clampQty = (qty: number, stock: number) => {
  const max = stock > 0 ? stock : 99;
  return Math.max(1, Math.min(Math.trunc(qty) || 1, Math.min(max, 99)));
};

function readStored(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry): CartItem | null => {
        if (!entry || typeof entry !== "object") return null;
        const item = entry as Record<string, unknown>;
        const id = Number(item.id);
        const qty = Number(item.qty);
        const stock = Number(item.stock);
        if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(qty) || qty <= 0) return null;
        return {
          id,
          name: String(item.name ?? ""),
          unit: String(item.unit ?? "piece"),
          price: item.price === null || item.price === undefined ? null : Number(item.price),
          stock: Number.isFinite(stock) ? stock : 0,
          categoryId:
            item.categoryId === null || item.categoryId === undefined ? null : Number(item.categoryId),
          categoryName: String(item.categoryName ?? ""),
          qty: clampQty(qty, Number.isFinite(stock) ? stock : 0),
        };
      })
      .filter((item): item is CartItem => item !== null);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setItems(readStored());
    setMounted(true);
  }, []);

  // Persist only once the stored cart has been read: writing the pre-hydration empty list would
  // erase the cart of a visitor reloading /commande or /panier (and StrictMode double-mounts).
  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage blocked: cart stays in memory */
    }
  }, [items, mounted]);

  // Keep several tabs of the shop in sync.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== CART_STORAGE_KEY) return;
      setItems(readStored());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addItem = useCallback((product: CartProductInput, qty = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, ...product, qty: clampQty(item.qty + qty, product.stock) }
            : item,
        );
      }
      return [...current, { ...product, qty: clampQty(qty, product.stock) }];
    });
  }, []);

  const setQty = useCallback((id: number, qty: number) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, qty: clampQty(qty, item.stock) } : item)),
    );
  }, []);

  const removeItem = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const pricedCount = items.filter((item) => item.price !== null).reduce((sum, item) => sum + item.qty, 0);
    const subtotal =
      Math.round(
        items.reduce((sum, item) => sum + (item.price === null ? 0 : item.price * item.qty), 0) * 100,
      ) / 100;
    const hasQuote = items.some((item) => item.price === null);
    return {
      items,
      mounted,
      count,
      pricedCount,
      subtotal,
      hasQuote,
      isOpen,
      openCart,
      closeCart,
      addItem,
      setQty,
      removeItem,
      clearCart,
    };
  }, [items, mounted, isOpen, openCart, closeCart, addItem, setQty, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
