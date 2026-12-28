"use client";

import { ChevronRight, Menu, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { categoryVisual } from "@/lib/categories";
import { localized } from "@/lib/i18n";
import type { RayonLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", key: "nav.home" },
  { href: "/catalogue", key: "nav.catalogue" },
  { href: "/a-propos", key: "nav.about" },
  { href: "/contact", key: "nav.contact" },
  { href: "/suivi", key: "nav.tracking" },
] as const;

export function MobileNav({ rayons }: { rayons: RayonLink[] }) {
  const { t, lang, dir, setLang } = useLanguage();
  const { theme, toggleTheme, mounted } = useTheme();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={t("nav.openMenu")}
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none lg:hidden"
        >
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent
        side={dir === "rtl" ? "right" : "left"}
        className="w-[20rem] gap-0 border-0 bg-card p-0 sm:max-w-[20rem]"
      >
        <SheetHeader className="border-b border-border px-5 py-4 text-start">
          <SheetTitle className="sr-only">{t("nav.openMenu")}</SheetTitle>
          <Logo tagline={t("brand.tagline")} />
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <HeaderSearch variant="light" onDone={() => setOpen(false)} />

          <nav className="mt-5 flex flex-col gap-0.5">
            {LINKS.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <SheetClose asChild key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-2.5 text-[0.9375rem] font-semibold transition-colors",
                      active ? "bg-accent text-brand" : "text-foreground hover:bg-secondary",
                    )}
                  >
                    {t(link.key)}
                    <ChevronRight className="size-4 opacity-40 rtl:rotate-180" />
                  </Link>
                </SheetClose>
              );
            })}
          </nav>

          <p className="kicker mt-6 text-muted-foreground">{t("nav.rayons")}</p>
          <div className="mt-2 grid gap-0.5">
            {rayons.map((rayon) => {
              const visual = categoryVisual(rayon.id, rayon.name);
              const Icon = visual.icon;
              return (
                <SheetClose asChild key={rayon.id}>
                  <Link
                    href={`/catalogue?category=${rayon.slug}`}
                    className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm transition-colors hover:bg-secondary"
                    style={{ ["--rayon" as string]: rayon.color }}
                  >
                    <span className="rayon-tint rayon-icon flex size-8 items-center justify-center rounded-lg">
                      <Icon className="size-4" />
                    </span>
                    <span className="flex-1 font-medium">
                      {localized(rayon.name, rayon.name_fr, rayon.name_ar, lang)}
                    </span>
                    <span className="tabular text-xs text-muted-foreground">{rayon.count}</span>
                  </Link>
                </SheetClose>
              );
            })}
          </div>

          <div className="mt-6 flex items-center gap-2 border-t border-border pt-5">
            <div className="flex flex-1 rounded-xl border border-border p-1">
              <button
                type="button"
                onClick={() => setLang("fr")}
                className={cn(
                  "h-8 flex-1 rounded-lg text-xs font-bold transition-colors",
                  lang === "fr" ? "bg-navy text-white" : "text-muted-foreground hover:text-foreground",
                )}
              >
                FR
              </button>
              <button
                type="button"
                onClick={() => setLang("ar")}
                className={cn(
                  "h-8 flex-1 rounded-lg text-xs font-bold transition-colors",
                  lang === "ar" ? "bg-navy text-white" : "text-muted-foreground hover:text-foreground",
                )}
              >
                ع
              </button>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t("nav.theme")}
              className="flex size-10 items-center justify-center rounded-xl border border-border text-foreground transition-colors hover:bg-secondary"
            >
              {mounted && theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
