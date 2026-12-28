import { Clock, Lock, LogOut, MapPin, MessageCircle, Phone, Store, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { loginAction, logoutAction } from "@/app/admin/actions";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import { ProductVisual } from "@/components/shop/ProductVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isAdmin } from "@/lib/admin-auth";
import { formatDate, formatPrice } from "@/lib/format";
import type { DictionaryKey } from "@/lib/i18n";
import { getServerI18n, type ServerI18n } from "@/lib/i18n/server";
import { getOrdersOverview, listOrders, type Order, type OrderStatus } from "@/lib/orders";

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

type Props = { searchParams: Promise<{ error?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  const { error } = await searchParams;
  const { t, lang } = await getServerI18n();
  const admin = await isAdmin();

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
            {error && <p className="text-xs font-medium text-loss">{t("admin.wrong")}</p>}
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

  const [orders, overview] = await Promise.all([listOrders(80), getOrdersOverview()]);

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

      {orders.length === 0 ? (
        <div className="paper-card mt-6 rounded-2xl px-6 py-14 text-center text-sm text-muted-foreground">
          {t("admin.empty")}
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
