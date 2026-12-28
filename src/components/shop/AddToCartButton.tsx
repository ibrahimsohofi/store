"use client";

import { FileText, Plus, Ban } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/CartProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { isPriceOnRequest, stockState } from "@/lib/format";
import { cn } from "@/lib/utils";

export type AddableProduct = {
  id: number;
  name: string;
  unit: string;
  selling_price: number;
  remaining_stock: number;
  min_stock_level?: number | null;
  category_id: number | null;
  category_name?: string | null;
};

export function AddToCartButton({
  product,
  qty = 1,
  variant = "icon",
  className,
}: {
  product: AddableProduct;
  qty?: number;
  variant?: "icon" | "full" | "outline" | "icon-lg";
  className?: string;
}) {
  const { t } = useLanguage();
  const { addItem, openCart } = useCart();

  const out = stockState(product) === "out";
  const onRequest = isPriceOnRequest(product.selling_price);
  const label = onRequest ? t("product.requestQuote") : t("product.addToCart");

  const handleAdd = () => {
    addItem(
      {
        id: product.id,
        name: product.name,
        unit: product.unit,
        price: onRequest ? null : Number(product.selling_price),
        stock: Number(product.remaining_stock ?? 0),
        categoryId: product.category_id,
        categoryName: product.category_name ?? "",
      },
      qty,
    );
    toast.success(onRequest ? t("product.quoteAdded") : t("product.added"), {
      description: t("product.addedText", { name: product.name }),
      action: { label: t("cart.viewCart"), onClick: () => openCart() },
    });
  };

  if (out) {
    const disabledLabel = t("product.stock.out");
    if (variant === "icon" || variant === "icon-lg") {
      return (
        <Button
          type="button"
          variant="outline"
          size={variant === "icon-lg" ? "icon-lg" : "icon"}
          disabled
          aria-label={disabledLabel}
          title={disabledLabel}
          className={cn("rounded-xl", className)}
        >
          <Ban />
        </Button>
      );
    }
    return (
      <Button type="button" variant="outline" size="lg" disabled className={cn("w-full", className)}>
        <Ban />
        {disabledLabel}
      </Button>
    );
  }

  if (variant === "icon" || variant === "icon-lg") {
    return (
      <Button
        type="button"
        variant="brand"
        size={variant === "icon-lg" ? "icon-lg" : "icon"}
        onClick={handleAdd}
        aria-label={label}
        title={label}
        className={cn("rounded-xl", className)}
      >
        {onRequest ? <FileText /> : <Plus />}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant={variant === "outline" ? "outline" : "brand"}
      size="lg"
      onClick={handleAdd}
      className={cn("w-full", className)}
    >
      {onRequest ? <FileText /> : <Plus />}
      {label}
    </Button>
  );
}
