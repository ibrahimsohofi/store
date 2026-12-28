"use client";

import { Check, ChevronDown, Languages } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("nav.language")}
          className={cn(
            "flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-2.5 text-xs font-bold text-white transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none",
            className,
          )}
        >
          <Languages className="size-4" />
          <span className={lang === "ar" ? "text-[0.8125rem]" : "text-[0.8125rem]"}>
            {lang === "ar" ? "ع" : "FR"}
          </span>
          <ChevronDown className="size-3.5 opacity-60" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 rounded-xl p-1.5">
        <DropdownMenuItem
          onClick={() => setLang("fr")}
          className={cn("cursor-pointer rounded-lg py-2", lang === "fr" && "font-semibold text-brand")}
        >
          <span className="flex-1">Français</span>
          {lang === "fr" && <Check className="size-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setLang("ar")}
          className={cn("cursor-pointer rounded-lg py-2", lang === "ar" && "font-semibold text-brand")}
        >
          <span className="flex-1">العربية</span>
          {lang === "ar" && <Check className="size-4" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
