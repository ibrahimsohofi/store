import type { CSSProperties } from "react";
import { categoryVisual } from "@/lib/categories";
import { refLabel } from "@/lib/format";
import { type Lang, localized } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type VisualProduct = {
  id: number;
  name: string;
  category_id: number | null;
  category_name: string | null;
  category_name_fr?: string | null;
  category_name_ar?: string | null;
};

const SIZE_CLASSES: Record<string, string> = {
  mini: "size-14 shrink-0 rounded-xl",
  card: "aspect-[4/3] w-full",
  detail: "aspect-square w-full rounded-2xl",
  wide: "aspect-[16/10] w-full",
};

/**
 * Every catalogue row gets a blueprint tile tinted in its rayon colour and stamped with the
 * rayon icon: the catalogue ships without usable photos, this keeps 4 600 cards consistent.
 */
export function ProductVisual({
  product,
  lang = "fr",
  size = "card",
  showRef = true,
  showCategory = true,
  className,
}: {
  product: VisualProduct;
  lang?: Lang;
  size?: "mini" | "card" | "detail" | "wide";
  showRef?: boolean;
  showCategory?: boolean;
  className?: string;
}) {
  const visual = categoryVisual(product.category_id ?? 0, product.category_name ?? product.name);
  const Icon = visual.icon;
  const rotate = ((product.id % 5) - 2) * 3;
  const categoryLabel = product.category_id
    ? localized(
        product.category_name ?? "",
        product.category_name_fr,
        product.category_name_ar,
        lang,
      )
    : "";
  const isMini = size === "mini";

  return (
    <div
      aria-hidden={isMini ? "true" : undefined}
      className={cn("relative isolate overflow-hidden bg-paper", SIZE_CLASSES[size], className)}
      style={{ "--rayon": visual.color } as CSSProperties}
    >
      <div className="blueprint absolute inset-0 opacity-70" />
      <div className="rayon-wash absolute inset-0" />
      <div className="rayon-ring absolute -end-[14%] -bottom-[22%] aspect-square w-[82%] rounded-full border border-dashed opacity-70" />
      <Icon
        strokeWidth={isMini ? 1.6 : 1.15}
        className="rayon-icon absolute end-[7%] bottom-[9%] opacity-95 drop-shadow-[0_8px_14px_rgba(7,41,77,0.16)] dark:drop-shadow-[0_8px_14px_rgba(0,0,0,0.4)]"
        style={{
          height: isMini ? "58%" : "54%",
          width: "auto",
          transform: `rotate(${rotate}deg)`,
        }}
      />
      {!isMini && showRef && (
        <span className="absolute start-3 top-3 rounded-full border border-border/70 bg-card/85 px-2 py-1 font-mono text-[0.625rem] font-medium tracking-wide text-foreground/70 backdrop-blur-sm">
          {refLabel(product.id, lang)}
        </span>
      )}
      {!isMini && showCategory && categoryLabel && (
        <span className="kicker absolute start-3 bottom-3 max-w-[58%] truncate text-foreground/55">
          {categoryLabel}
        </span>
      )}
    </div>
  );
}
