"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { POPULAR_SEARCHES } from "@/lib/categories";
import { cn } from "@/lib/utils";

export function HeroSearch({ className }: { className?: string }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [value, setValue] = useState("");

  return (
    <div className={cn("w-full", className)}>
      <form
        role="search"
        className="relative"
        onSubmit={(event) => {
          event.preventDefault();
          const query = value.trim();
          router.push(query ? `/catalogue?q=${encodeURIComponent(query)}` : "/catalogue");
        }}
      >
        <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-white/50" />
        <input
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={t("home.hero.searchPlaceholder")}
          aria-label={t("catalogue.searchLabel")}
          className="h-14 w-full rounded-2xl border border-white/15 bg-white/10 pe-[6.5rem] ps-12 text-[0.9375rem] text-white placeholder:text-white/45 backdrop-blur-sm focus:border-brand/70 focus:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:pe-36"
        />
        <Button
          type="submit"
          variant="brand"
          size="lg"
          className="absolute end-1.5 top-1/2 h-11 -translate-y-1/2 px-4 sm:px-5"
        >
          <Search className="sm:hidden" />
          <span className="hidden sm:inline">{t("home.hero.searchCta")}</span>
        </Button>
      </form>

      <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs">
        <span className="kicker text-white/45">{t("home.hero.popularLabel")}</span>
        {POPULAR_SEARCHES.map((term) => (
          <Link
            key={term}
            href={`/catalogue?q=${encodeURIComponent(term)}`}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-medium text-white/70 transition-colors hover:border-brand/60 hover:text-white"
          >
            {term}
          </Link>
        ))}
      </div>
    </div>
  );
}
