import { Clock, DatabaseZap, Lock, LogOut, MapPin, MessageCircle, Phone, Search, Store, Truck, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { loginAction, logoutAction } from "@/app/admin/actions";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import { ProductVisual } from "@/components/shop/ProductVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ADMIN_PASSCODE_READY, isAdmin } from "@/lib/admin-auth";
import { websiteReachable } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import type { DictionaryKey } from "@/lib/i18n";
import { getServerI18n, type ServerI18n } from "@/lib/i18n/server";
import { getOrdersOverview, listOrders, type Order, type OrderStatus } from "@/lib/orders";
import { ORDER_STATUSES } from "@/lib/order-statuses";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Espace magasin",
  robots: { index: false, follow: false },
};

const STATUS_BADGE: Record<OrderStatus, "due" | "default" | "gain" | "loss"> = {
  pending: "due",
  confirmed: "default",
  ready: "gain",
  completed: "gain",
  cancelled: "loss",
};

type Props = { searchParams: Promise<{ error?: string; status?: string; q?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  const sp = await searchParams;
  const { t, tp, lang } = await getServerI18n();
  const admin = await isAdmin();

  if (!admin && !ADMIN_PASSCODE_READY) {
    return (
      <section className="container-shop py-12 md:py-16">
        <div className="paper-card mx-auto max-w-md rounded-3xl p-6 sm:p-8">
          <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-brand">
            <Lock className="size-5" />
          </span>
          <p className="kicker mt-5 text-brand">{t("admin.kicker")}</p>
          <h1 className="mt-2 font-display text-[2rem] leading-tight text-navy dark:text-foreground">
            {t("admin.lockedTitle")}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {t("admin.lockedText")}
          </p>
        </div>
      </section>
    );
  }

  if (!admin) {
    return (
      <section className="container-shop py-12 md:py-16">
        <div className="paper-card mx-auto max-w-md rounded-3xl p-6 sm:p-8">
          <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-brand">
            <Lock className="size-5" />
          </span>
          <p className="kicker mt-5 text-brand">{t("admin.kicker")}</p>
          <h1 className="mt-2 font-display text-[2rem] leading-tight text-navy dark:text-foreground">
            {t("admin.loginTitle")}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("admin.loginText")}</p>

          <form action={loginAction} className="mt-6 flex flex-col gap-2">
            <label htmlFor="passcode" className="text-[0.8125rem] font-semibold">
              {t("admin.passcode")}
            </label>
            <Input
              id="passcode"
              name="passcode"
              type="password"
              autoComplete="current-password"
              required
              className="h-11 rounded-xl border-border bg-card"
            />
            {sp.error && <p className="text-xs font-medium text-loss">{t("admin.wrong")}</p>}
            <Button type="submit" variant="brand" size="lg" className="mt-2 w-full">
              {t("admin.enter")}
            </Button>
          </form>
          <p className="mt-4 text-[0.6875rem] leading-relaxed text-muted-foreground">
            {t("admin.lead")}
          </p>
        </div>
      </section>
    );
  }

  if (!(await websiteReachable())) {
    return (
      <section className="container-shop py-12 md:py-16">
        <div className="paper-card mx-auto max-w-lg rounded-3xl p-6 sm:p-8">
          <span className="flex size-12 items-center justify-center rounded-xl bg-due-soft text-due">
            <DatabaseZap className="size-5" />
          </span>
          <p className="kicker mt-5 text-brand">{t("admin.kicker")}</p>
          <h1 className="mt-2 font-display text-[1.9rem] leading-tight text-navy dark:text-foreground">
            {t("admin.unavailableTitle")}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {t("admin.unavailableText")}
          </p>
        </div>
      </section>
    );
  }

  const validStatus =
    sp.status && (ORDER_STATUSES as readonly string[]).includes(sp.status)
      ? (sp.status as OrderStatus)
      : "all";
  const q = (sp.q ?? "").trim().slice(0, 80);

  const [orders, overview] = await Promise.all([
    listOrders({ limit: 80, status: validStatus, q }),
    getOrdersOverview(),
  ]);

  const adminHref = (patch: { status?: OrderStatus | "all"; q?: string }) => {
    const params = new URLSearchParams();
    const nextStatus = patch.status ?? validStatus;
    const nextQuery = (patch.q ?? q).trim();
    if (nextStatus !== "all") params.set("status", nextStatus);
    if (nextQuery) params.set("q", nextQuery);
    const qs = params.toString();
    return qs ? `/admin?${qs}` : "/admin";
  };

  const tabs: { value: OrderStatus | "all"; label: string; count: number }[] = [
    { value: "all", label: t("admin.filter.all"), count: overview.total },
    ...ORDER_STATUSES.map((status) => ({
      value: status,
      label: t(`order.status.${status}` as DictionaryKey),
      count: overview.byStatus[status],
    })),
  ];
  const filtered = validStatus !== "all" || q !== "";

  return (
    <section className="container-shop pt-8 pb-10 md:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker flex items-center gap-2 text-brand">
            <span className="h-px w-5 bg-brand" />
            {t("admin.kicker")}
          </p>
          <h1 className="mt-3 font-display text-[2.25rem] leading-[1.02] text-navy sm:text-[3rem] dark:text-foreground">
            {t("admin.title")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {t("admin.lead")}
          </p>
        </div>
        <form action={logoutAction}>
          <Button type="submit" variant="outline">
            <LogOut />
            {t("admin.logout")}
          </Button>
        </form>
      </div>

      {/* overview */}
      <dl className="mt-7 grid gap-3 sm:grid-cols-3">
        {[
          { label: t("admin.stats.total"), value: String(overview.total) },
          { label: t("admin.stats.pending"), value: String(overview.pending) },
          { label: t("admin.stats.revenue"), value: formatPrice(overview.revenue, lang) },
        ].map((item) => (
          <div key={item.label} className="paper-card rounded-2xl p-5">
            <dt className="kicker text-muted-foreground">{item.label}</dt>
            <dd className="tabular mt-2 text-2xl font-extrabold tracking-tight">{item.value}</dd>
          </div>
        ))}
      </dl>

      {/* status tabs */}
      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const activeTab = validStatus === tab.value;
          return (
            <Link
              key={tab.value}
              href={adminHref({ status: tab.value })}
              aria-current={activeTab ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-[0.8125rem] font-semibold whitespace-nowrap transition-colors",
                activeTab
                  ? "border-brand bg-accent text-brand"
                  : "border-border bg-card text-foreground hover:border-brand/50 hover:bg-secondary",
              )}
            >
              {tab.label}
              <span
                className={cn(
                  "tabular rounded-full px-1.5 py-0.5 text-[0.625rem] font-bold",
                  activeTab ? "bg-brand text-white" : "bg-secondary text-muted-foreground",
                )}
              >
                {tab.count}
              </span>
            </Link>
          );
        })}
      </div>

      {/* search + count */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <form method="get" action="/admin" className="flex min-w-[16rem] flex-1 items-center gap-2 sm:max-w-md">
          {validStatus !== "all" && <input type="hidden" name="status" value={validStatus} />}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              name="q"
              defaultValue={q}
              placeholder={t("admin.searchPlaceholder")}
              aria-label={t("admin.searchPlaceholder")}
              className="h-10 rounded-xl border-border bg-card pe-3 ps-9 text-sm"
            />
          </div>
          <Button type="submit" variant="outline">
            {t("common.search")}
          </Button>
          {filtered && (
            <Link
              href="/admin"
              aria-label={t("catalogue.reset")}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="size-4" />
            </Link>
          )}
        </form>
        <p className="tabular text-sm font-semibold text-muted-foreground">
          {tp("admin.count", orders.length)}
        </p>
      </div>

      {/* orders */}
      {orders.length === 0 ? (
        <div className="paper-card mt-6 rounded-2xl px-6 py-14 text-center text-sm text-muted-foreground">
          {filtered ? t("admin.emptyFiltered") : t("admin.empty")}
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {orders.map((order) => (
            <AdminOrderCard key={order.id} order={order} i18n={{ t, lang }} />
          ))}
        </div>
      )}
    </section>
  );
}

function AdminOrderCard({
  order,
  i18n,
}: {
  order: Order;
  i18n: Pick<ServerI18n, "t" | "lang">;
}) {
  const { t, lang } = i18n;
  const isDelivery = order.delivery_method === "delivery";

  return (
    <article className="paper-card rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-base font-bold tracking-wider" dir="ltr">
              {order.order_number}
            </span>
            <Badge variant={STATUS_BADGE[order.status]}>
              {t(`order.status.${order.status}` as DictionaryKey)}
            </Badge>
            {order.has_quote && <Badge variant="due">{t("cart.quoteBadge")}</Badge>}
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5" />
            {formatDate(order.created_at, lang, true)}
          </p>
        </div>
        <div className="w-full sm:w-48">
          <OrderStatusForm id={order.id} status={order.status} />
          <p className="mt-1 text-[0.625rem] text-muted-foreground">{t("admin.statusHint")}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 border-t border-border/70 pt-4 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-1.5 text-sm">
          <p className="font-bold">{order.customer_name}</p>
          <p className="flex items-center gap-2 text-muted-foreground">
            <Phone className="size-3.5 text-brand" />
            <a href={`tel:${order.phone.replace(/\s+/g, "")}`} dir="ltr" className="hover:text-brand">
              {order.phone}
            </a>
          </p>
          {order.email && (
            <p className="flex items-center gap-2 text-muted-foreground">
              <MessageCircle className="size-3.5 text-brand" />
              <a href={`mailto:${order.email}`} dir="ltr" className="hover:text-brand">
                {order.email}
              </a>
            </p>
          )}
          <p className="flex items-start gap-2 text-muted-foreground">
            {isDelivery ? (
              <Truck className="mt-0.5 size-3.5 shrink-0 text-brand" />
            ) : (
              <Store className="mt-0.5 size-3.5 shrink-0 text-brand" />
            )}
            <span>
              {isDelivery ? t("admin.delivery.delivery") : t("admin.delivery.pickup")}
              {(order.address || order.city) && (
                <>
                  <br />
                  <span className="inline-flex items-start gap-1">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" />
                    <span>{[order.address, order.city].filter(Boolean).join(", ")}</span>
                  </span>
                </>
              )}
            </span>
          </p>
          {order.notes && (
            <p className="rounded-lg bg-paper px-3 py-2 text-xs leading-relaxed text-foreground">
              {order.notes}
            </p>
          )}
        </div>

        <ul className="divide-y divide-border/70">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-2.5 first:pt-0">
              <Link href={`/produit/${item.product_id}`} className="shrink-0">
                <ProductVisual
                  product={{
                    id: item.product_id,
                    name: item.product_name,
                    category_id: item.category_id,
                    category_name: "",
                  }}
                  lang={lang}
                  size="mini"
                  className="size-10 rounded-lg"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/produit/${item.product_id}`}
                  className="line-clamp-1 text-[0.8125rem] font-semibold hover:text-brand"
                >
                  {item.product_name}
                </Link>
                <p className="tabular text-xs text-muted-foreground">
                  {item.quantity} ×{" "}
                  {item.price_on_request ? t("cart.quoteBadge") : formatPrice(item.unit_price, lang)}
                </p>
              </div>
              <span className="tabular shrink-0 text-sm font-bold">
                {item.price_on_request ? "—" : formatPrice(item.line_total, lang)}
              </span>
            </li>
          ))}
          <li className="flex items-center justify-between gap-3 pt-2.5 text-sm font-extrabold">
            <span>{t("common.total")}</span>
            <span className="tabular">{formatPrice(order.total, lang)}</span>
          </li>
        </ul>
      </div>
    </article>
  );
}
