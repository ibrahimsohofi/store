"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { cn } from "@/lib/utils";

export function HeaderSearch({
  className,
  onDone,
  autoFocus = false,
}: {
  className?: string;
  onDone?: () => void;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const [value, setValue] = useState("");

  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const query = value.trim();
        router.push(query ? `/catalogue?q=${encodeURIComponent(query)}` : "/catalogue");
        onDone?.();
      }}
    >
      <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-white/55" />
      <input
        type="search"
        name="q"
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => setValue(event.target.value)}
        placeholder={t("nav.searchPlaceholder")}
        aria-label={t("catalogue.searchLabel")}
        className="h-10 w-full rounded-xl border border-white/15 bg-white/10 pe-3 ps-9 text-sm text-white placeholder:text-white/50 focus:border-brand/70 focus:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      />
    </form>
  );
}
