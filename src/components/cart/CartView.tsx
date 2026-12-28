"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { BrandLoader } from "@/components/brand/BrandLoader";
import { CartLine } from "@/components/cart/CartLine";
import { useCart } from "@/components/providers/CartProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";

export function CartView() {
  const { items, subtotal, hasQuote, count, mounted, clearCart } = useCart();
  const { t, tp, lang } = useLanguage();

  if (!mounted) return <BrandLoader label={t("common.loading")} />;

  if (items.length === 0) {
    return (
      <div className="paper-card mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl px-6 py-14 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
          <ShoppingCart className="size-7" />
        </span>
        <div>
          <h2 className="text-lg font-bold tracking-tight">{t("cart.empty.title")}</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {t("cart.empty.text")}
          </p>
        </div>
        <Button asChild variant="brand" size="lg">
          <Link href="/catalogue">{t("cart.empty.cta")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-foreground">{tp("cart.items", count)}</p>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-loss"
          >
            {t("cart.clear")}
          </button>
        </div>
        {items.map((item) => (
          <CartLine key={item.id} item={item} variant="page" />
        ))}
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="paper-card rounded-2xl p-5">
          <h2 className="kicker text-muted-foreground">{t("cart.summary")}</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">{t("common.subtotal")}</dt>
              <dd className="tabular font-bold">{formatPrice(subtotal, lang)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">{t("cart.delivery.pickup")}</dt>
              <dd className="font-semibold text-gain">{t("cart.delivery.free")}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
              <dt className="font-bold">{t("common.total")}</dt>
              <dd className="tabular text-xl font-extrabold">{formatPrice(subtotal, lang)}</dd>
            </div>
          </dl>

          {hasQuote && (
            <p className="mt-3 rounded-lg bg-due-soft px-3 py-2 text-xs leading-relaxed text-due">
              {t("cart.quoteNote")}
            </p>
          )}

          <Button asChild variant="brand" size="lg" className="mt-4 w-full">
            <Link href="/commande">{t("cart.checkout")}</Link>
          </Button>
          <Button asChild variant="ghost" className="mt-1 w-full">
            <Link href="/catalogue">{t("cart.continue")}</Link>
          </Button>
        </div>
      </aside>
    </div>
  );
}
