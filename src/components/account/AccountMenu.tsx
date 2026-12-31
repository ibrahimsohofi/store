"use client";

import { ChevronDown, LayoutDashboard, LogOut, Settings, ShoppingBag, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { logoutAction } from "@/app/account-actions";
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
import { cn } from "@/lib/utils";

const TRIGGER_CLASS =
  "flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none";

/** Header account control: "Connexion" for guests, a small menu for logged-in customers. */
export function AccountMenu({ account }: { account: AccountSummary | null }) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  if (!account) {
    const active = pathname.startsWith("/connexion") || pathname.startsWith("/inscription");
    return (
      <Link
        href="/connexion"
        aria-label={t("nav.login")}
        className={cn(TRIGGER_CLASS, active && "border-brand/40 bg-brand/15")}
      >
        <UserRound className="size-4 shrink-0" />
        <span className="hidden whitespace-nowrap lg:inline">{t("nav.login")}</span>
      </Link>
    );
  }

  const firstName = account.name.trim().split(/\s+/)[0] ?? account.name;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("nav.account")}
          className={cn(TRIGGER_CLASS, pathname.startsWith("/compte") && "border-brand/40 bg-brand/15")}
        >
          <UserRound className="size-4 shrink-0" />
          <span className="hidden max-w-24 truncate lg:inline">{firstName}</span>
          <ChevronDown className="hidden size-3.5 opacity-60 lg:inline" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-xl p-1.5">
        <DropdownMenuLabel className="px-2 py-1.5">
          <span className="block truncate text-sm font-semibold">{account.name}</span>
          <span className="block truncate text-xs font-normal text-muted-foreground" dir="ltr">
            {account.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2">
          <Link href="/compte" className="flex items-center gap-2.5">
            <LayoutDashboard className="size-4 opacity-70" />
            {t("nav.account")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2">
          <Link href="/compte/commandes" className="flex items-center gap-2.5">
            <ShoppingBag className="size-4 opacity-70" />
            {t("account.nav.orders")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2">
          <Link href="/compte/parametres" className="flex items-center gap-2.5">
            <Settings className="size-4 opacity-70" />
            {t("account.nav.settings")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={pending}
          className="cursor-pointer rounded-lg py-2"
          onSelect={(event) => {
            event.preventDefault();
            startTransition(async () => {
              await logoutAction();
            });
          }}
        >
          <LogOut className="size-4 opacity-70 rtl:rotate-180" />
          {t("nav.logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
