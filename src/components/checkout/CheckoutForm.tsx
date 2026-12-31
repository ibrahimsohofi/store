"use client";

import { CircleAlert, Loader2, ShieldCheck, ShoppingCart, Store, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLoader } from "@/components/brand/BrandLoader";
import { useCart } from "@/components/providers/CartProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type FieldKey = "customerName" | "phone" | "email" | "city" | "address" | "notes";
type FieldErrors = Partial<Record<FieldKey, string>>;
type StockProblem = { id: number; name: string; code: string; available: number };
type DeliveryMethod = "pickup" | "delivery";

export type CheckoutDefaults = {
  customerName?: string;
  phone?: string;
  email?: string;
  city?: string;
  address?: string;
  deliveryMethod?: DeliveryMethod;
  /** Set when the form is pre-filled from a customer account (shows a notice). */
  accountEmail?: string;
};

export function CheckoutForm({ defaults }: { defaults?: CheckoutDefaults } = {}) {
  const { items, subtotal, hasQuote, mounted, clearCart } = useCart();
  const { t, lang } = useLanguage();
  const router = useRouter();

  const [values, setValues] = useState({
    customerName: defaults?.customerName ?? "",
    phone: defaults?.phone ?? "",
    email: defaults?.email ?? "",
    city: defaults?.city ?? "",
    address: defaults?.address ?? "",
    notes: "",
  });
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    defaults?.deliveryMethod ?? "pickup",
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problems, setProblems] = useState<StockProblem[]>([]);
  const [genericError, setGenericError] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const setValue = (key: FieldKey, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  if (!mounted) return <BrandLoader label={t("common.loading")} />;

  if (items.length === 0) {
    return (
      <div className="paper-card mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl px-6 py-14 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
          <ShoppingCart className="size-7" />
        </span>
        <p className="text-sm leading-relaxed text-muted-foreground">{t("checkout.emptyCart")}</p>
        <Button asChild variant="brand" size="lg">
          <Link href="/catalogue">{t("cart.empty.cta")}</Link>
        </Button>
      </div>
    );
  }

  const errorText = (code: string | undefined) => {
    if (!code) return null;
    const key = `checkout.field.${code}`;
    return t(key as "checkout.field.required");
  };

  const fieldClass = (bad?: string) =>
    cn(
      "h-11 rounded-xl border-border bg-card text-[0.9375rem]",
      bad && "border-destructive focus-visible:border-destructive",
    );

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrors({});
    setProblems([]);
    setGenericError(false);
    setRateLimited(false);
    setUnavailable(false);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          deliveryMethod,
          items: items.map((item) => ({ id: item.id, quantity: item.qty })),
        }),
      });
      const data: {
        ok?: boolean;
        orderNumber?: string;
        error?: string;
        fields?: FieldErrors;
        problems?: StockProblem[];
      } = await response.json().catch(() => ({}));

      if (response.ok && data.ok && data.orderNumber) {
        clearCart();
        router.push(`/commande/${data.orderNumber}`);
        return;
      }
      if (data.error === "validation" && data.fields) {
        setErrors(data.fields);
      } else if (data.error === "stock" && Array.isArray(data.problems)) {
        setProblems(data.problems);
      } else if (response.status === 429 || data.error === "rate_limited") {
        setRateLimited(true);
      } else if (data.error === "unavailable" || response.status === 503) {
        setUnavailable(true);
      } else {
        setGenericError(true);
      }
    } catch {
      setGenericError(true);
    } finally {
      setSubmitting(false);
    }
  };

  const methods: { value: DeliveryMethod; icon: typeof Store; label: string; text: string }[] = [
    {
      value: "pickup",
      icon: Store,
      label: t("checkout.pickup"),
      text: t("checkout.pickupText"),
    },
    {
      value: "delivery",
      icon: Truck,
      label: t("checkout.delivery"),
      text: t("checkout.deliveryText"),
    },
  ];

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      {defaults?.accountEmail && (
        <p className="flex items-center gap-2 rounded-xl border border-gain/30 bg-gain-soft px-3.5 py-3 text-xs font-medium leading-relaxed text-gain lg:col-span-2">
          <ShieldCheck className="size-4 shrink-0" />
          <span className="flex-1">
            {t("checkout.accountPrefill", { email: defaults.accountEmail })}
          </span>
          <Link
            href="/compte/parametres"
            className="font-semibold underline-offset-2 hover:underline"
          >
            {t("account.nav.settings")}
          </Link>
        </p>
      )}
      <div className="flex flex-col gap-5">
        {/* contact */}
        <section className="paper-card rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-[1.75rem] leading-none text-navy dark:text-foreground">
            {t("checkout.contact")}
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="customerName" className="text-[0.8125rem] font-semibold">
                {t("checkout.fullName")} <span className="text-brand">*</span>
              </label>
              <Input
                id="customerName"
                autoComplete="name"
                value={values.customerName}
                onChange={(event) => setValue("customerName", event.target.value)}
                aria-invalid={Boolean(errors.customerName)}
                className={cn("mt-1.5", fieldClass(errors.customerName))}
              />
              {errors.customerName && (
                <p className="mt-1.5 text-xs font-medium text-loss">{errorText(errors.customerName)}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="text-[0.8125rem] font-semibold">
                {t("checkout.phone")} <span className="text-brand">*</span>
              </label>
              <Input
                id="phone"
                type="tel"
                dir="ltr"
                autoComplete="tel"
                placeholder="06 12 34 56 78"
                value={values.phone}
                onChange={(event) => setValue("phone", event.target.value)}
                aria-invalid={Boolean(errors.phone)}
                className={cn("mt-1.5", fieldClass(errors.phone))}
              />
              {errors.phone && (
                <p className="mt-1.5 text-xs font-medium text-loss">{errorText(errors.phone)}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="text-[0.8125rem] font-semibold">
                {t("checkout.email")}{" "}
                <span className="font-normal text-muted-foreground">({t("common.optional")})</span>
              </label>
              <Input
                id="email"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={values.email}
                onChange={(event) => setValue("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                className={cn("mt-1.5", fieldClass(errors.email))}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs font-medium text-loss">{errorText(errors.email)}</p>
              )}
            </div>

            <div>
              <label htmlFor="city" className="text-[0.8125rem] font-semibold">
                {t("checkout.city")}{" "}
                {deliveryMethod === "delivery" && <span className="text-brand">*</span>}
              </label>
              <Input
                id="city"
                autoComplete="address-level2"
                value={values.city}
                onChange={(event) => setValue("city", event.target.value)}
                aria-invalid={Boolean(errors.city)}
                className={cn("mt-1.5", fieldClass(errors.city))}
              />
              {errors.city && (
                <p className="mt-1.5 text-xs font-medium text-loss">{errorText(errors.city)}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="text-[0.8125rem] font-semibold">
                {t("checkout.address")}{" "}
                {deliveryMethod === "delivery" ? (
                  <span className="text-brand">*</span>
                ) : (
                  <span className="font-normal text-muted-foreground">({t("common.optional")})</span>
                )}
              </label>
              <Input
                id="address"
                autoComplete="street-address"
                placeholder={t("checkout.addressPlaceholder")}
                value={values.address}
                onChange={(event) => setValue("address", event.target.value)}
                aria-invalid={Boolean(errors.address)}
                className={cn("mt-1.5", fieldClass(errors.address))}
              />
              {errors.address && (
                <p className="mt-1.5 text-xs font-medium text-loss">{errorText(errors.address)}</p>
              )}
            </div>
          </div>
        </section>

        {/* delivery method */}
        <section className="paper-card rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-[1.75rem] leading-none text-navy dark:text-foreground">
            {t("checkout.method")}
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {methods.map((method) => {
              const selected = deliveryMethod === method.value;
              const Icon = method.icon;
              return (
                <button
                  key={method.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setDeliveryMethod(method.value)}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-4 text-start transition-all",
                    selected
                      ? "border-brand bg-accent shadow-[0_14px_30px_-22px_rgba(247,107,3,0.95)]"
                      : "border-border bg-card hover:border-brand/40",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg",
                      selected ? "bg-brand text-white" : "bg-secondary text-muted-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-bold">{method.label}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      {method.text}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "mt-1 flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                      selected ? "border-brand" : "border-input",
                    )}
                  >
                    {selected && <span className="size-2 rounded-full bg-brand" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5">
            <label htmlFor="notes" className="text-[0.8125rem] font-semibold">
              {t("checkout.notes")}{" "}
              <span className="font-normal text-muted-foreground">({t("common.optional")})</span>
            </label>
            <Textarea
              id="notes"
              value={values.notes}
              onChange={(event) => setValue("notes", event.target.value)}
              placeholder={t("checkout.notesPlaceholder")}
              className="mt-1.5 min-h-24 rounded-xl border-border bg-card px-3.5 py-3 text-[0.9375rem]"
            />
            {errors.notes && (
              <p className="mt-1.5 text-xs font-medium text-loss">{errorText(errors.notes)}</p>
            )}
          </div>
        </section>
      </div>

      {/* summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="paper-card rounded-2xl p-5">
          <h2 className="kicker text-muted-foreground">{t("checkout.summary")}</h2>

          <ul className="mt-4 space-y-3">
            {items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="line-clamp-2 font-medium">{item.name}</span>
                  <span className="tabular text-xs text-muted-foreground">× {item.qty}</span>
                </span>
                <span
                  className={cn(
                    "tabular shrink-0 font-semibold",
                    item.price === null && "rounded-full bg-due-soft px-2 py-0.5 text-[0.6875rem] text-due",
                  )}
                >
                  {item.price === null
                    ? t("cart.quoteBadge")
                    : formatPrice(item.price * item.qty, lang)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">{t("common.subtotal")}</dt>
              <dd className="tabular font-bold">{formatPrice(subtotal, lang)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">
                {deliveryMethod === "pickup" ? t("cart.delivery.pickup") : t("cart.delivery.home")}
              </dt>
              <dd className={cn("text-xs font-semibold", deliveryMethod === "pickup" ? "text-gain" : "text-due")}>
                {deliveryMethod === "pickup" ? t("cart.delivery.free") : t("cart.delivery.homeNote")}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
              <dt className="font-bold">{t("common.total")}</dt>
              <dd className="tabular text-xl font-extrabold">{formatPrice(subtotal, lang)}</dd>
            </div>
          </dl>

          {hasQuote && (
            <p className="mt-3 rounded-lg bg-due-soft px-3 py-2 text-xs leading-relaxed text-due">
              {t("cart.quoteNote")}
            </p>
          )}

          {problems.length > 0 && (
            <div className="mt-4 rounded-xl border border-loss/30 bg-loss-soft px-3.5 py-3 text-xs leading-relaxed text-loss">
              <p className="flex items-center gap-1.5 font-bold">
                <CircleAlert className="size-4" />
                {t("checkout.errorStock")}
              </p>
              <ul className="mt-1.5 list-disc space-y-0.5 ps-4">
                {problems.map((problem) => (
                  <li key={problem.id}>
                    {problem.name} —{" "}
                    {t(`checkout.stock.${problem.code}` as "checkout.stock.out", {
                      available: problem.available,
                    })}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {genericError && (
            <p className="mt-4 rounded-xl border border-loss/30 bg-loss-soft px-3.5 py-3 text-xs font-medium leading-relaxed text-loss">
              {t("checkout.errorGeneric")}
            </p>
          )}

          {rateLimited && (
            <p className="mt-4 rounded-xl border border-due/30 bg-due-soft px-3.5 py-3 text-xs font-medium leading-relaxed text-due">
              {t("checkout.errorRateLimit")}
            </p>
          )}

          {unavailable && (
            <p className="mt-4 rounded-xl border border-due/30 bg-due-soft px-3.5 py-3 text-xs font-medium leading-relaxed text-due">
              {t("checkout.errorUnavailable")}
            </p>
          )}

          <Button type="submit" variant="brand" size="lg" className="mt-4 w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="animate-spin" />
                {t("checkout.submitting")}
              </>
            ) : (
              t("checkout.submit")
            )}
          </Button>

          <p className="mt-3 flex items-start gap-1.5 text-[0.6875rem] leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-gain" />
            {t("checkout.secureNote")}
          </p>
          <Button asChild variant="ghost" size="sm" className="mt-1 w-full">
            <Link href="/panier">{t("cart.title")}</Link>
          </Button>
        </div>
      </aside>
    </form>
  );
}
