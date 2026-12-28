import { stockState } from "@/lib/format";
import { type Lang, translate } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TONE = {
  in: { pill: "bg-gain-soft text-gain border-gain/20", dot: "bg-gain" },
  low: { pill: "bg-due-soft text-due border-due/25", dot: "bg-due" },
  out: { pill: "bg-loss-soft text-loss border-loss/20", dot: "bg-loss" },
} as const;

export function stockTone(state: "in" | "low" | "out") {
  return TONE[state];
}

export function StockPill({
  remaining_stock,
  min_stock_level,
  lang,
  variant = "pill",
  className,
}: {
  remaining_stock: number | null | undefined;
  min_stock_level: number | null | undefined;
  lang: Lang;
  variant?: "pill" | "dot" | "text";
  className?: string;
}) {
  const state = stockState({ remaining_stock, min_stock_level });
  const label = translate(lang, `product.stock.${state}` as "product.stock.in");
  const tone = TONE[state];

  if (variant === "dot") {
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-[0.8125rem] font-medium", className)}>
        <span className={cn("size-2 rounded-full", tone.dot)} />
        {label}
      </span>
    );
  }

  if (variant === "text") {
    return (
      <span className={cn("text-[0.8125rem] font-semibold", className)}>{label}</span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.6875rem] font-semibold backdrop-blur-sm",
        tone.pill,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", tone.dot)} />
      {label}
    </span>
  );
}
