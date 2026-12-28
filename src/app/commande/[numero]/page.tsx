import {
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Store,
  Truck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductVisual } from "@/components/shop/ProductVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatPrice } from "@/lib/format";
import type { DictionaryKey } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import { getOrderByNumber, type OrderStatus } from "@/lib/orders";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = Promise<{ numero: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { numero } = await params;
  return { title: `Commande ${decodeURIComponent(numero).toUpperCase()}` };
}

const STATUS_BADGE: Record<OrderStatus, "due" | "default" | "gain" | "loss"> = {
  pending: "due",
  confirmed: "default",
  ready: "gain",
  completed: "gain",
  cancelled: "loss",
};

const STATUS_LABEL: Record<OrderStatus, DictionaryKey> = {
  pending: "order.status.pending",
  confirmed: "order.status.confirmed",
  ready: "order.status.ready",
  completed: "order.status.completed",
  cancelled: "order.status.cancelled",
};

export default async function OrderPage({ params }: { params: Params }) {
  const { numero } = await params;
  const decoded = decodeURIComponent(numero);
  const { t, tp, lang } = await getServerI18n();
  const order = await getOrderByNumber(decoded);

  if (!order) notFound();

  const doneSteps =
    order.status === "confirmed"
      ? 1
      : order.status === "ready"
        ? 2
        : order.status === "completed"
          ? 3
          : 0;
  const steps = [t("order.timeline.received"), t("order.timeline.confirmed"), t("order.timeline.ready")];
  const waNumber = siteConfig.whatsapp.replace(/[^\d]/g, "");
  const isDelivery = order.delivery_method === "delivery";

  return (
    <div className="container-shop pt-8 pb-10 md:pt-10">
      {/* ------------------------------------------------------------ hero -- */}
      <section className="pegboard rounded-3xl px-6 py-8 text-white sm:px-9 sm:py-10">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-xl">
            <p className="kicker flex items-center gap-2 text-brand">
              <CheckCircle2 className="size-4" />
              {t("order.kicker")}
            </p>
            <h1 className="mt-3 font-display text-[2.25rem] leading-[1.03] sm:text-[2.75rem]">
              {t("order.title")}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              {t("order.lead", { phone: order.phone })}
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-sm">
            <p className="kicker text-white/55">{t("order.number")}</p>
            <p className="mt-1.5 font-mono text-xl font-bold tracking-wider" dir="ltr">
              {order.order_number}
            </p>
            <p className="mt-1 text-xs text-white/55">{formatDate(order.created_at, lang, true)}</p>
          </div>
        </div>
      </section>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_22rem]">
        {/* ---------------------------------------------------------- items -- */}
        <div className="flex flex-col gap-5">
          <section className="paper-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[1.75rem] leading-none text-navy dark:text-foreground">
                {t("order.items")}
              </h2>
              <span className="tabular text-xs font-semibold text-muted-foreground">
                {tp("order.items", order.items_count)}
              </span>
            </div>

            <ul className="mt-4 divide-y divide-border/70">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3.5 py-3.5 first:pt-1 last:pb-0">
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
                      className="size-14"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/produit/${item.product_id}`}
                      className="line-clamp-2 text-sm leading-snug font-semibold hover:text-brand"
                    >
                      {item.product_name}
                    </Link>
                    <p className="tabular mt-1 text-xs text-muted-foreground">
                      {item.price_on_request
                        ? t("cart.quoteBadge")
                        : `${item.quantity} × ${formatPrice(item.unit_price, lang)}`}
                    </p>
                  </div>
                  <span className="tabular shrink-0 text-sm font-extrabold">
                    {item.price_on_request ? "—" : formatPrice(item.line_total, lang)}
                  </span>
                </li>
              ))}
            </ul>

            {order.notes && (
              <div className="mt-5 rounded-xl border border-dashed border-border bg-paper px-4 py-3">
                <p className="kicker text-muted-foreground">{t("order.notes")}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground">{order.notes}</p>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-dashed border-border bg-paper px-5 py-5 sm:px-6">
            <h2 className="kicker text-brand">{t("order.next")}</h2>
            <ol className="mt-3 grid gap-3">
              {[t("order.next.1"), t("order.next.2"), t("order.next.3")].map((line, index) => (
                <li key={line} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                  <span className="font-mono text-xs font-bold text-brand">0{index + 1}</span>
                  {line}
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* ----------------------------------------------------------- side -- */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
          {/* status */}
          <section className="paper-card rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="kicker text-muted-foreground">{t("order.status")}</h2>
              <Badge variant={STATUS_BADGE[order.status]}>
                {t(STATUS_LABEL[order.status])}
              </Badge>
            </div>

            {order.status !== "cancelled" && (
              <ol className="mt-4 space-y-3">
                {steps.map((label, index) => {
                  const done = index < doneSteps;
                  const current = index === doneSteps;
                  return (
                    <li key={label} className="flex items-center gap-3">
                      <span
                        className={cn(
                          "flex size-6 shrink-0 items-center justify-center rounded-full border text-[0.625rem] font-bold",
                          done
                            ? "border-gain bg-gain-soft text-gain"
                            : current
                              ? "border-brand bg-accent text-brand"
                              : "border-border bg-card text-muted-foreground/60",
                        )}
                      >
                        {done ? <CheckCircle2 className="size-3.5" /> : index + 1}
                      </span>
                      <span
                        className={cn(
                          "text-sm",
                          done
                            ? "font-semibold text-foreground"
                            : current
                              ? "font-semibold text-brand"
                              : "text-muted-foreground",
                        )}
                      >
                        {label}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}

            <dl className="mt-5 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">{t("common.subtotal")}</dt>
                <dd className="tabular font-bold">{formatPrice(order.subtotal, lang)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">
                  {isDelivery ? t("cart.delivery.home") : t("cart.delivery.pickup")}
                </dt>
                <dd className={cn("text-xs font-semibold", isDelivery ? "text-due" : "text-gain")}>
                  {isDelivery ? t("cart.delivery.homeNote") : t("cart.delivery.free")}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <dt className="font-bold">{t("common.total")}</dt>
                <dd className="tabular text-lg font-extrabold">{formatPrice(order.total, lang)}</dd>
              </div>
            </dl>
            {order.has_quote && (
              <p className="mt-3 rounded-lg bg-due-soft px-3 py-2 text-xs leading-relaxed text-due">
                {t("order.quoteNote")}
              </p>
            )}
          </section>

          {/* customer + pickup */}
          <section className="paper-card rounded-2xl p-5">
            <h2 className="kicker text-muted-foreground">{t("order.customer")}</h2>
            <div className="mt-3 space-y-2 text-sm">
              <p className="font-bold text-foreground">{order.customer_name}</p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <Phone className="size-3.5 text-brand" />
                <span dir="ltr">{order.phone}</span>
              </p>
              {order.email && (
                <p className="flex items-center gap-2 text-muted-foreground">
                  <MessageCircle className="size-3.5 text-brand" />
                  <span dir="ltr">{order.email}</span>
                </p>
              )}
              <p className="flex items-start gap-2 text-muted-foreground">
                {isDelivery ? (
                  <Truck className="mt-0.5 size-3.5 shrink-0 text-brand" />
                ) : (
                  <Store className="mt-0.5 size-3.5 shrink-0 text-brand" />
                )}
                <span>
                  {isDelivery ? t("checkout.delivery") : t("checkout.pickup")}
                  {order.address && (
                    <>
                      <br />
                      <span className="flex items-start gap-1 pt-1">
                        <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                        <span>
                          {order.address}
                          {order.city ? `, ${order.city}` : ""}
                        </span>
                      </span>
                    </>
                  )}
                  {!order.address && order.city && (
                    <>
                      <br />
                      {order.city}
                    </>
                  )}
                </span>
              </p>
            </div>
          </section>

          {/* actions */}
          <div className="flex flex-col gap-2">
            <Button asChild variant="brand" size="lg">
              <a href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`}>
                <Phone />
                {t("order.contact")}
              </a>
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button asChild variant="outline">
                <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noreferrer">
                  <MessageCircle />
                  {t("contact.whatsapp")}
                </a>
              </Button>
              <Button asChild variant="outline">
                <Link href="/catalogue">
                  {t("order.continue")}
                  <ArrowRight className="rtl:rotate-180" />
                </Link>
              </Button>
            </div>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
              <Clock className="size-3.5" />
              {t("contact.days")} · <span dir="ltr">{siteConfig.hours}</span>
            </p>
          </div>
        </aside>
      </div>

      <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <CircleDot className="size-3.5 text-brand" />
        {t("order.retry")} —{" "}
        <Link href="/suivi" className="font-semibold text-brand hover:underline">
          {t("nav.tracking")}
        </Link>
      </p>
    </div>
  );
}
