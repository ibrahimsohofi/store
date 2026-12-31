import { ArrowRight, PackageOpen, ShoppingBag, Store, Truck } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatPrice } from "@/lib/format";
import type { DictionaryKey } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import type { Order, OrderStatus } from "@/lib/orders";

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

/** Order history list shared by /compte (recent) and /compte/commandes (all). */
export async function AccountOrderList({ orders }: { orders: Order[] }) {
  const { t, tp, lang } = await getServerI18n();

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-paper px-6 py-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
          <PackageOpen className="size-6" />
        </span>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          {t("account.orders.empty")}
        </p>
        <Link
          href="/catalogue"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
        >
          {t("account.orders.cta")}
          <ArrowRight className="size-4 rtl:rotate-180" />
        </Link>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border/70">
      {orders.map((order) => (
        <li key={order.id}>
          <Link
            href={`/commande/${order.order_number}`}
            className="group flex flex-wrap items-center gap-x-4 gap-y-2 py-4 transition-colors first:pt-0 last:pb-0 hover:text-brand"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
              {order.delivery_method === "delivery" ? (
                <Truck className="size-5" />
              ) : (
                <Store className="size-5" />
              )}
            </span>

            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold tracking-wide" dir="ltr">
                  {order.order_number}
                </span>
                <Badge variant={STATUS_BADGE[order.status]}>{t(STATUS_LABEL[order.status])}</Badge>
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {formatDate(order.created_at, lang, true)} · {tp("order.items", order.items_count)}
              </span>
            </span>

            <span className="flex items-center gap-3">
              <span className="tabular text-sm font-extrabold">
                {formatPrice(order.total, lang)}
              </span>
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Small stat tile used on the account overview. */
export function AccountStat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof ShoppingBag;
}) {
  return (
    <div className="paper-card flex items-center gap-3 rounded-2xl px-4 py-3.5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-brand">
        <Icon className="size-4.5" />
      </span>
      <span className="min-w-0">
        <span className="kicker block text-[0.625rem] text-muted-foreground">{label}</span>
        <span className="mt-0.5 block truncate font-display text-xl leading-none text-navy dark:text-foreground">
          {value}
        </span>
      </span>
    </div>
  );
}
