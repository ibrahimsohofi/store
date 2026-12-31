import Link from "next/link";
import type { CSSProperties } from "react";
import { ProductVisual } from "@/components/shop/ProductVisual";
import { PriceLabel } from "@/components/shop/PriceLabel";
import { StockPill } from "@/components/shop/StockPill";
import { AddToCartButton } from "@/components/shop/AddToCartButton";
import type { ProductCardData } from "@/lib/catalogue";
import { categoryVisual } from "@/lib/categories";
import { localized } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";

export async function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardData;
  priority?: boolean;
}) {
  const { lang } = await getServerI18n();
  const visual = categoryVisual(product.category_id ?? 0, product.category_name ?? product.name);
  const categoryLabel = product.category_id
    ? localized(product.category_name ?? "", product.category_name_fr, product.category_name_ar, lang)
    : "";

  return (
    <article
      className="paper-card group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-[0_24px_44px_-26px_rgba(7,41,77,0.6)]"
      style={{ "--rayon": visual.color } as CSSProperties}
    >
      <Link
        href={`/produit/${product.id}`}
        aria-label={product.name}
        className="absolute inset-0 z-[1] rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      <div className="relative overflow-hidden">
        <ProductVisual
          product={product}
          lang={lang}
          size="card"
          showCategory={false}
          priority={priority}
          className="transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute end-3 top-3 z-[2]">
          <StockPill
            remaining_stock={product.remaining_stock}
            min_stock_level={product.min_stock_level}
            lang={lang}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {categoryLabel && (
          <span className="kicker flex items-center gap-1.5 text-muted-foreground">
            <span className="rayon-solid size-1.5 rounded-full" />
            {categoryLabel}
          </span>
        )}
        <h3 className="line-clamp-2 min-h-[2.7em] text-[0.9375rem] leading-snug font-semibold tracking-tight text-foreground">
          {product.name}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <PriceLabel price={product.selling_price} lang={lang} size="md" />
          <div className="relative z-[3]">
            <AddToCartButton product={product} variant="icon" />
          </div>
        </div>
      </div>
    </article>
  );
}
