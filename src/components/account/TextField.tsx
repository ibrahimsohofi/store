"use client";

import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type TextFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  /** Shown at the end of the label row, e.g. "facultatif". */
  aside?: string;
} & Omit<ComponentProps<typeof Input>, "id">;

/** Label + input + hint/error used by the account forms (same look as the checkout fields). */
export function TextField({ id, label, error, hint, aside, className, ...props }: TextFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-[0.8125rem] font-semibold">
        <span>
          {label}
          {props.required && <span className="text-brand"> *</span>}
        </span>
        {aside && <span className="text-xs font-normal text-muted-foreground">{aside}</span>}
      </label>
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        className={cn(
          "mt-1.5 h-11 rounded-xl border-border bg-card text-[0.9375rem]",
          error && "border-loss focus-visible:border-loss",
          className,
        )}
        {...props}
      />
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-loss">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
