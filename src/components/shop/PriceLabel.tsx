import { formatPrice, isPriceOnRequest } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: "text-[0.8125rem]",
  md: "text-[1.0625rem]",
  lg: "text-2xl",
  xl: "text-3xl md:text-[2.5rem]",
} as const;

export function PriceLabel({
  price,
  lang,
  size = "md",
  className,
}: {
  price: number | null | undefined;
  lang: Lang;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  if (isPriceOnRequest(price)) {
    return (
      <span
        className={cn(
          "font-semibold tracking-tight text-muted-foreground",
          size === "xl" ? "text-xl md:text-2xl" : size === "lg" ? "text-lg" : "text-[0.8125rem] md:text-sm",
          className,
        )}
      >
        {formatPrice(null, lang)}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "tabular font-extrabold tracking-[-0.02em] text-navy dark:text-foreground",
        SIZES[size],
        className,
      )}
    >
      {formatPrice(price, lang)}
    </span>
  );
}
