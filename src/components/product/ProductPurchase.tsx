"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { AddToCartButton, type AddableProduct } from "@/components/shop/AddToCartButton";
import { QuantityStepper } from "@/components/shop/QuantityStepper";
import { Button } from "@/components/ui/button";
import { isPriceOnRequest, stockState } from "@/lib/format";

export function ProductPurchase({ product }: { product: AddableProduct }) {
  const { t } = useLanguage();
  const [qty, setQty] = useState(1);

  const out = stockState(product) === "out";
  const onRequest = isPriceOnRequest(product.selling_price);
  const max = Math.max(1, Math.min(Number(product.remaining_stock ?? 1), 99));

  if (out) {
    return (
      <div className="mt-6 flex flex-col gap-3">
        <p className="rounded-xl bg-loss-soft px-4 py-3 text-sm font-medium text-loss">
          {t("product.stock.outText")}
        </p>
        <Button asChild variant="brand" size="lg">
          <Link href="/contact">{t("product.outCta")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper value={qty} onChange={setQty} max={max} />
        <div className="min-w-[13rem] flex-1">
          <AddToCartButton product={product} qty={qty} variant="full" />
        </div>
      </div>
      {onRequest && (
        <p className="mt-3 rounded-xl bg-due-soft px-4 py-3 text-xs leading-relaxed text-due">
          {t("product.quoteNote")}
        </p>
      )}
    </div>
  );
}
