"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { type CartItem, useCart } from "@/components/providers/CartProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { QuantityStepper } from "@/components/shop/QuantityStepper";
import { ProductVisual } from "@/components/shop/ProductVisual";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export function CartLine({
  item,
  variant = "sheet",
}: {
  item: CartItem;
  variant?: "sheet" | "page";
}) {
  const { setQty, removeItem } = useCart();
  const { t, lang } = useLanguage();
  const onRequest = item.price === null;
  const product = {
    id: item.id,
    name: item.name,
    category_id: item.categoryId,
    category_name: item.categoryName,
  };

  if (variant === "sheet") {
    return (
      <div className="flex gap-3 py-1">
        <Link href={`/produit/${item.id}`} className="shrink-0">
          <ProductVisual product={product} lang={lang} size="mini" />
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href={`/produit/${item.id}`}
            className="line-clamp-2 text-sm leading-snug font-semibold hover:text-brand"
          >
            {item.name}
          </Link>
          <div className="mt-1 text-xs text-muted-foreground">
            {onRequest ? (
              <span className="rounded-full bg-due-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-due">
                {t("cart.quoteBadge")}
              </span>
            ) : (
              <span className="tabular">
                {formatPrice(item.price, lang)} / {t("cart.unit")}
              </span>
            )}
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <QuantityStepper
              value={item.qty}
              onChange={(next) => setQty(item.id, next)}
              max={item.stock}
              size="sm"
            />
            {!onRequest && (
              <span className="tabular ms-auto text-sm font-bold">
                {formatPrice((item.price ?? 0) * item.qty, lang)}
              </span>
            )}
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              aria-label={t("common.remove")}
              className={cn(
                "flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-loss-soft hover:text-loss",
                onRequest && "ms-auto",
              )}
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="paper-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:gap-5">
      <Link href={`/produit/${item.id}`} className="shrink-0 self-start sm:self-center">
        <ProductVisual product={product} lang={lang} size="mini" className="size-20" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          href={`/produit/${item.id}`}
          className="line-clamp-2 text-base leading-snug font-semibold hover:text-brand"
        >
          {item.name}
        </Link>
        <div className="mt-1.5 text-sm text-muted-foreground">
          {onRequest ? (
            <span className="rounded-full bg-due-soft px-2.5 py-0.5 text-xs font-semibold text-due">
              {t("cart.quoteBadge")}
            </span>
          ) : (
            <span className="tabular">
              {formatPrice(item.price, lang)} / {t("cart.unit")}
            </span>
          )}
        </div>
      </div>
      <QuantityStepper
        value={item.qty}
        onChange={(next) => setQty(item.id, next)}
        max={item.stock}
        className="self-start sm:self-center"
      />
      <div className="flex items-center justify-between gap-4 sm:w-32 sm:flex-col sm:items-end sm:justify-center sm:gap-2">
        {onRequest ? (
          <span className="text-sm font-semibold text-muted-foreground">
            {formatPrice(null, lang)}
          </span>
        ) : (
          <span className="tabular text-lg font-extrabold">
            {formatPrice((item.price ?? 0) * item.qty, lang)}
          </span>
        )}
        <button
          type="button"
          onClick={() => removeItem(item.id)}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-loss-soft hover:text-loss"
        >
          <Trash2 className="size-4" />
          {t("common.remove")}
        </button>
      </div>
    </div>
  );
}
