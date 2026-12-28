"use client";

import { Minus, Plus } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { cn } from "@/lib/utils";

export function QuantityStepper({
  value,
  onChange,
  max = 99,
  min = 1,
  size = "md",
  className,
}: {
  value: number;
  onChange: (next: number) => void;
  max?: number;
  min?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const { t } = useLanguage();
  const cap = Math.max(min, Math.min(max, 99));
  const buttonSize = size === "sm" ? "size-8" : "size-10";
  const width = size === "sm" ? "w-9" : "w-12";

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-xl border border-border bg-card p-1",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={t("common.decrease")}
        className={cn(
          "flex items-center justify-center rounded-lg text-foreground transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-35",
          buttonSize,
        )}
      >
        <Minus className="size-4" />
      </button>
      <span className={cn("tabular text-center text-sm font-bold select-none", width)}>
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(cap, value + 1))}
        disabled={value >= cap}
        aria-label={t("common.increase")}
        className={cn(
          "flex items-center justify-center rounded-lg text-foreground transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-35",
          buttonSize,
        )}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
