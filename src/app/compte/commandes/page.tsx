import type { Metadata } from "next";
import { AccountNav } from "@/components/account/AccountNav";
import { AccountOrderList } from "@/components/account/AccountOrderList";
import { getServerI18n } from "@/lib/i18n/server";
import { requireAccount } from "@/lib/accounts";
import { listOrdersByAccount } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: `${t("account.nav.orders")} — ${t("nav.account")}`,
    robots: { index: false, follow: false },
  };
}

export default async function AccountOrdersPage() {
  const { t, tp } = await getServerI18n();
  const account = await requireAccount("/compte/commandes");
  const orders = await listOrdersByAccount(account.id, 200);

  return (
    <div className="container-shop pt-8 pb-10 md:pt-10">
      <header>
        <p className="kicker flex items-center gap-2 text-brand">
          <span className="h-px w-5 bg-brand" />
          {t("account.orders.kicker")}
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <h1 className="font-display text-[2.25rem] leading-[1.02] tracking-[-0.01em] text-navy sm:text-[2.75rem] dark:text-foreground">
            {t("account.orders.title")}
          </h1>
          <span className="tabular mb-1.5 text-xs font-semibold text-muted-foreground">
            {tp("account.orders.n", orders.length)}
          </span>
        </div>
        <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-muted-foreground">
          {t("account.orders.lead")}
        </p>
        <div className="mt-6">
          <AccountNav active="orders" />
        </div>
      </header>

      <section className="paper-card mt-6 rounded-2xl p-5 sm:p-6">
        <AccountOrderList orders={orders} />
      </section>
    </div>
  );
}
