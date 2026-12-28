"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { cn } from "@/lib/utils";

export function CartButton({ className }: { className?: string }) {
  const { count, openCart, mounted } = useCart();
  const { t } = useLanguage();

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={t("nav.cart")}
      className={cn(
        "relative flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none",
        className,
      )}
    >
      <ShoppingCart className="size-[18px]" />
      <span className="hidden sm:inline">{t("nav.cart")}</span>
      {mounted && count > 0 && (
        <span className="tabular absolute -top-1.5 -end-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[0.6875rem] font-bold text-white shadow-[0_4px_10px_-2px_rgba(247,107,3,0.8)]">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
