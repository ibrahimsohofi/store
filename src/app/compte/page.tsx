import { ArrowRight, Clock3, ShoppingBag, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AccountNav } from "@/components/account/AccountNav";
import { AccountOrderList, AccountStat } from "@/components/account/AccountOrderList";
import { formatDate } from "@/lib/format";
import { getServerI18n } from "@/lib/i18n/server";
import { requireAccount } from "@/lib/accounts";
import { listOrdersByAccount } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return { title: t("nav.account"), robots: { index: false, follow: false } };
}

export default async function AccountPage() {
  const { t, tp, lang } = await getServerI18n();
  const account = await requireAccount("/compte");
  const orders = await listOrdersByAccount(account.id, 50);
  const recent = orders.slice(0, 3);
  const pending = orders.filter((order) => order.status === "pending").length;
  const firstName = account.fullName.trim().split(/\s+/)[0] ?? account.fullName;

  return (
    <div className="container-shop pt-8 pb-10 md:pt-10">
      <header>
        <p className="kicker flex items-center gap-2 text-brand">
          <span className="h-px w-5 bg-brand" />
          {t("account.dashboard.kicker")}
        </p>
        <h1 className="mt-3 font-display text-[2.25rem] leading-[1.02] tracking-[-0.01em] text-navy sm:text-[2.75rem] dark:text-foreground">
          {t("account.dashboard.title", { name: firstName })}
        </h1>
        <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-muted-foreground">
          {t("account.dashboard.lead")}
        </p>
        <div className="mt-6">
          <AccountNav active="overview" />
        </div>
      </header>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <AccountStat
          label={t("account.dashboard.orders")}
          value={tp("account.orders.n", orders.length)}
          icon={ShoppingBag}
        />
        <AccountStat
          label={t("account.dashboard.pending")}
          value={String(pending)}
          icon={Clock3}
        />
        <AccountStat
          label={t("account.dashboard.since")}
          value={formatDate(account.createdAt, lang)}
          icon={UserRound}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_20rem] lg:items-start">
        <section className="paper-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-[1.75rem] leading-none text-navy dark:text-foreground">
              {t("account.dashboard.recent")}
            </h2>
            {orders.length > recent.length && (
              <Link
                href="/compte/commandes"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
              >
                {t("account.dashboard.seeAll")}
                <ArrowRight className="size-4 rtl:rotate-180" />
              </Link>
            )}
          </div>

          <div className="mt-4">
            {recent.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border bg-paper px-5 py-8 text-center text-sm leading-relaxed text-muted-foreground">
                {t("account.dashboard.empty")}
              </p>
            ) : (
              <AccountOrderList orders={recent} />
            )}
          </div>
        </section>

        <aside className="paper-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="kicker text-muted-foreground">{t("account.dashboard.settings")}</h2>
            <Link
              href="/compte/parametres"
              className="text-xs font-semibold text-brand hover:underline"
            >
              {t("account.dashboard.editSettings")}
            </Link>
          </div>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">{t("account.field.fullName")}</dt>
              <dd className="font-semibold">{account.fullName}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t("account.field.email")}</dt>
              <dd className="font-semibold break-all" dir="ltr">
                {account.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t("account.field.phone")}</dt>
              <dd className="font-semibold" dir="ltr">
                {account.phone}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t("account.field.delivery")}</dt>
              <dd className="font-semibold">
                {account.deliveryMethod === "delivery"
                  ? t("checkout.delivery")
                  : t("checkout.pickup")}
              </dd>
            </div>
            {(account.city || account.address) && (
              <div>
                <dt className="text-xs text-muted-foreground">{t("account.field.address")}</dt>
                <dd className="font-semibold">
                  {[account.address, account.city].filter(Boolean).join(", ")}
                </dd>
              </div>
            )}
          </dl>
        </aside>
      </div>
    </div>
  );
}
