"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { CartLine } from "@/components/cart/CartLine";
import { useCart } from "@/components/providers/CartProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatPrice } from "@/lib/format";

export function CartSheet() {
  const { isOpen, closeCart, items, subtotal, hasQuote, count } = useCart();
  const { t, tp, lang } = useLanguage();

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeCart();
      }}
    >
      <SheetContent side="right" className="flex w-full flex-col gap-0 border-0 bg-card p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="flex items-center gap-2 font-sans text-lg font-extrabold tracking-tight">
            <ShoppingCart className="size-5 text-brand" />
            {t("cart.title")}
          </SheetTitle>
          <SheetDescription className="text-xs">{tp("cart.items", count)}</SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
              <ShoppingCart className="size-7" />
            </span>
            <div>
              <p className="font-semibold">{t("cart.empty.title")}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t("cart.empty.text")}</p>
            </div>
            <Button asChild variant="brand">
              <Link href="/catalogue" onClick={closeCart}>
                {t("cart.empty.cta")}
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-2">
              {items.map((item) => (
                <div key={item.id} className="border-b border-border/70 py-3 last:border-0">
                  <CartLine item={item} />
                </div>
              ))}
            </div>
            <footer className="border-t border-border bg-paper px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{t("common.subtotal")}</span>
                <span className="tabular text-xl font-extrabold">
                  {formatPrice(subtotal, lang)}
                </span>
              </div>
              {hasQuote && (
                <p className="mt-2 rounded-lg bg-due-soft px-3 py-2 text-xs leading-relaxed text-due">
                  {t("cart.quoteNote")}
                </p>
              )}
              <div className="mt-4 flex flex-col gap-2">
                <Button asChild variant="brand" size="lg">
                  <Link href="/commande" onClick={closeCart}>
                    {t("cart.checkout")}
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/panier" onClick={closeCart}>
                    {t("cart.viewCart")}
                  </Link>
                </Button>
              </div>
            </footer>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
