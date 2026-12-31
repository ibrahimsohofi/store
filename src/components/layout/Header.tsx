"use client";

import { ChevronDown, Truck, FileText, Gauge, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountMenu } from "@/components/account/AccountMenu";
import { Logo } from "@/components/brand/Logo";
import { CartButton } from "@/components/layout/CartButton";
import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { MobileNav } from "@/components/layout/MobileNav";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AccountSummary } from "@/lib/accounts";
import { categoryVisual } from "@/lib/categories";
import { localized } from "@/lib/i18n";
import type { RayonLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

const TICKER_ITEMS = [
  { icon: Store, key: "ticker.pickup" },
  { icon: Truck, key: "ticker.delivery" },
  { icon: FileText, key: "ticker.quote" },
  { icon: Gauge, key: "ticker.realtime" },
] as const;

export function Ticker() {
  const { t } = useLanguage();
  return (
    <div className="border-b border-white/5 bg-navy-deep text-white/80">
      <div className="container-shop no-scrollbar flex h-9 items-center gap-6 overflow-x-auto text-[0.6875rem] font-medium tracking-wide max-md:flex-nowrap">
        {TICKER_ITEMS.map(({ icon: Icon, key }) => (
          <span key={key} className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <Icon className="size-3.5 text-brand" />
            {t(key)}
          </span>
        ))}
      </div>
    </div>
  );
}

const LINKS = [
  { href: "/", label: "nav.home" },
  { href: "/catalogue", label: "nav.catalogue" },
  { href: "/a-propos", label: "nav.about" },
  { href: "/contact", label: "nav.contact" },
] as const;

export function Header({
  rayons,
  account,
}: {
  rayons: RayonLink[];
  account: AccountSummary | null;
}) {
  const { t, lang } = useLanguage();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy text-white shadow-[0_14px_34px_-22px_rgba(3,20,42,0.95)] dark:bg-[#071627]">
      <div className="container-shop flex h-16 items-center gap-2 md:h-[4.5rem] md:gap-3">
        <MobileNav rayons={rayons} account={account} />

        <Logo onDark compact tagline={t("brand.tagline")} className="me-auto shrink-0 lg:me-0" />

        <nav className="ms-4 hidden items-center gap-0.5 lg:flex">
          {LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-[0.875rem] font-medium whitespace-nowrap transition-colors",
                  active
                    ? "text-brand"
                    : "text-white/78 hover:bg-white/10 hover:text-white",
                )}
              >
                {t(link.label)}
              </Link>
            );
          })}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "flex items-center gap-1 rounded-lg px-3 py-2 text-[0.875rem] font-medium whitespace-nowrap transition-colors focus-visible:outline-none",
                  pathname.startsWith("/catalogue") && !pathname.includes("category")
                    ? "text-white/78 hover:bg-white/10 hover:text-white"
                    : "text-white/78 hover:bg-white/10 hover:text-white",
                )}
              >
                {t("nav.rayons")}
                <ChevronDown className="size-3.5 opacity-60" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72 rounded-xl p-1.5">
              <DropdownMenuLabel className="kicker px-2 py-1.5 text-[0.625rem] text-muted-foreground">
                {t("home.rayons.kicker")}
              </DropdownMenuLabel>
              {rayons.map((rayon) => {
                const visual = categoryVisual(rayon.id, rayon.name);
                const Icon = visual.icon;
                return (
                  <DropdownMenuItem key={rayon.id} asChild className="cursor-pointer rounded-lg py-2">
                    <Link
                      href={`/catalogue?category=${rayon.slug}`}
                      style={{ ["--rayon" as string]: rayon.color }}
                      className="flex items-center gap-2.5"
                    >
                      <span className="rayon-tint rayon-icon flex size-7 items-center justify-center rounded-md">
                        <Icon className="size-3.5" />
                      </span>
                      <span className="flex-1 text-sm font-medium">
                        {localized(rayon.name, rayon.name_fr, rayon.name_ar, lang)}
                      </span>
                      <span className="tabular text-xs text-muted-foreground">{rayon.count}</span>
                    </Link>
                  </DropdownMenuItem>
                );
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2">
                <Link href="/catalogue" className="text-sm font-semibold text-brand">
                  {t("common.viewAll")}
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        <div className="ms-auto flex shrink-0 items-center gap-1.5 md:gap-2">
          <HeaderSearch className="hidden xl:block xl:w-44 2xl:w-64" />
          <LanguageSwitcher className="hidden shrink-0 md:flex" />
          <ThemeToggle className="hidden shrink-0 md:flex" />
          <AccountMenu account={account} />
          <CartButton className="shrink-0" />
        </div>
      </div>
    </header>
  );
}
