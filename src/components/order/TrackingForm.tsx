"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TrackingForm({ className }: { className?: string }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [value, setValue] = useState("");

  return (
    <form
      className={cn("flex flex-col gap-3 sm:flex-row", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const code = value.trim().toUpperCase();
        if (code === "") return;
        router.push(`/commande/${encodeURIComponent(code)}`);
      }}
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          dir="ltr"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={t("tracking.placeholder")}
          aria-label={t("order.number")}
          className="h-12 w-full rounded-xl border border-border bg-card pe-3 ps-10 font-mono text-base tracking-wider uppercase focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
        />
      </div>
      <Button type="submit" variant="brand" size="lg">
        {t("tracking.button")}
      </Button>
    </form>
  );
}
