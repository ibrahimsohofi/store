import { LayoutDashboard, Settings, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { getServerI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

type AccountTab = "overview" | "orders" | "settings";

const TABS: { key: AccountTab; href: string; icon: typeof LayoutDashboard; label: string }[] = [
  { key: "overview", href: "/compte", icon: LayoutDashboard, label: "account.nav.overview" },
  { key: "orders", href: "/compte/commandes", icon: ShoppingBag, label: "account.nav.orders" },
  { key: "settings", href: "/compte/parametres", icon: Settings, label: "account.nav.settings" },
];

/** Tabs shared by the account pages (/compte, /compte/commandes, /compte/parametres). */
export async function AccountNav({ active }: { active: AccountTab }) {
  const { t } = await getServerI18n();

  return (
    <nav aria-label={t("nav.account")} className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors",
              isActive
                ? "border-brand/45 bg-accent text-accent-foreground"
                : "border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {t(tab.label as "account.nav.overview")}
          </Link>
        );
      })}
    </nav>
  );
}
