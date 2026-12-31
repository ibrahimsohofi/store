import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  FileText,
  Gauge,
  MessageCircle,
  Phone,
  Store,
  Truck,
  UploadIcon,
} from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { PriceLabel } from "@/components/shop/PriceLabel";
import { ProductVisual } from "@/components/shop/ProductVisual";
import { Button } from "@/components/ui/button";
import type { Category, ProductCardData } from "@/lib/catalogue";
import { categoryVisual } from "@/lib/categories";
import { formatNumber } from "@/lib/format";
import { localized } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function SectionHeading({
  kicker,
  title,
  lead,
  action,
  className,
}: {
  kicker: string;
  title: ReactNode;
  lead?: string;
  action?: { href: string; label: string };
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <p className="kicker flex items-center gap-2 text-brand">
          <span className="h-px w-5 bg-brand" />
          {kicker}
        </p>
        <h2 className="mt-3 font-display text-[2rem] leading-[1.05] tracking-[-0.01em] text-navy sm:text-[2.5rem] dark:text-foreground">
          {title}
        </h2>
        {lead && <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">{lead}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg text-sm font-semibold text-navy transition-colors hover:text-brand md:self-end dark:text-foreground dark:hover:text-brand"
        >
          {action.label}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- hero picks -- */

export async function HeroPicks({ picks }: { picks: ProductCardData[] }) {
  const { t, lang } = await getServerI18n();
  if (picks.length === 0) return null;

  const [lead, ...rest] = picks;

  return (
    <div className="relative w-full">
      <p className="kicker mb-4 flex items-center gap-2 text-white/55">
        <span className="size-1.5 rounded-full bg-brand" />
        {t("home.hero.pickLabel")}
      </p>
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <Link
          href={`/produit/${lead.id}`}
          className="paper-card group flex flex-col overflow-hidden rounded-2xl bg-card text-foreground transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_50px_-25px_rgba(0,0,0,0.65)]"
        >
          <ProductVisual product={lead} lang={lang} size="wide" showRef={false} showCategory={false} priority />
          <div className="p-4">
            <p className="kicker text-muted-foreground">{lead.category_name}</p>
            <p className="mt-1.5 line-clamp-2 text-[0.9375rem] leading-snug font-semibold">
              {lead.name}
            </p>
            <div className="mt-3 flex items-center justify-between gap-2">
              <PriceLabel price={lead.selling_price} lang={lang} size="md" />
              <ArrowUpRight className="size-4 text-brand transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </Link>

        <div className="grid gap-3 sm:gap-4">
          {rest.slice(0, 2).map((product) => (
            <Link
              key={product.id}
              href={`/produit/${product.id}`}
              className="paper-card group flex items-center gap-3 overflow-hidden rounded-2xl bg-card p-2.5 text-foreground transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_40px_-24px_rgba(0,0,0,0.65)]"
            >
              <ProductVisual
                product={product}
                lang={lang}
                size="mini"
                className="size-16 rounded-xl sm:size-20"
              />
              <div className="min-w-0 flex-1 pe-1">
                <p className="kicker truncate text-muted-foreground">{product.category_name}</p>
                <p className="mt-1 line-clamp-2 text-[0.8125rem] leading-snug font-semibold">
                  {product.name}
                </p>
                <PriceLabel
                  price={product.selling_price}
                  lang={lang}
                  size="sm"
                  className="mt-1.5 block"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export async function HeroStats({
  total,
  available,
  rayons,
}: {
  total: number;
  available: number;
  rayons: number;
}) {
  const { t, lang } = await getServerI18n();
  const items = [
    { value: formatNumber(total, lang), label: t("home.hero.statRefsLabel") },
    { value: formatNumber(available, lang), label: t("home.hero.statAvailableLabel") },
    { value: formatNumber(rayons, lang), label: t("home.hero.statRayonsLabel") },
  ];
  return (
    <dl className="mt-10 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur-sm">
      {items.map((item) => (
        <div key={item.label} className="bg-navy/55 px-4 py-4 sm:px-6 sm:py-5">
          <dt className="kicker text-white/50">{item.label}</dt>
          <dd className="tabular mt-2 font-display text-3xl leading-none text-white sm:text-4xl">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------ rayon tiles -- */

export async function RayonTiles({ categories }: { categories: Category[] }) {
  const { t, tp, lang } = await getServerI18n();

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {categories.map((category, index) => {
        const visual = categoryVisual(category.id, category.name);
        const Icon = visual.icon;
        const label = localized(category.name, category.name_fr, category.name_ar, lang);
        return (
          <Link
            key={category.id}
            href={`/catalogue?category=${visual.slug}`}
            style={{ "--rayon": visual.color } as CSSProperties}
            className="paper-card group relative flex flex-col overflow-hidden rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_24px_44px_-26px_rgba(7,41,77,0.6)]"
          >
            <span className="rayon-solid absolute inset-x-0 top-0 h-1 opacity-90" />
            <div className="flex items-start justify-between">
              <span className="rayon-tint rayon-icon flex size-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105">
                <Icon className="size-6" strokeWidth={1.6} />
              </span>
              <span className="font-mono text-[0.6875rem] text-muted-foreground">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="mt-5">
              <h3 className="text-[1.0625rem] leading-tight font-bold tracking-tight">
                {label}
              </h3>
              <p className="tabular mt-1.5 text-[0.8125rem] text-muted-foreground">
                {tp("home.rayons.count", category.product_count)}
              </p>
              <p className="tabular mt-0.5 text-xs font-semibold text-gain">
                {t("home.rayons.available", {
                  count: formatNumber(category.in_stock_count, lang),
                })}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              {t("home.rayons.explore")}
              <ArrowUpRight className="size-3.5" />
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- services -- */

export async function ServicesSection() {
  const { t } = await getServerI18n();
  const services = [
    { icon: Store, key: "pickup" },
    { icon: Truck, key: "delivery" },
    { icon: FileText, key: "quote" },
    { icon: Gauge, key: "stock" },
  ] as const;
  const steps = [
    { icon: ClipboardList, index: "01" },
    { icon: UploadIcon, index: "02" },
    { icon: Store, index: "03" },
  ] as const;

  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
      <div>
        <p className="kicker flex items-center gap-2 text-brand">
          <span className="h-px w-5 bg-brand" />
          {t("home.services.kicker")}
        </p>
        <h2 className="mt-3 font-display text-[2rem] leading-[1.05] tracking-[-0.01em] text-navy sm:text-[2.5rem] dark:text-foreground">
          {t("home.services.title")}
        </h2>

        <div className="mt-8 grid gap-5">
          {steps.map(({ icon: Icon, index }, stepIndex) => (
            <div key={index} className="flex gap-4">
              <span className="font-mono text-xs font-semibold text-brand">{index}</span>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-navy dark:text-foreground">
                <Icon className="size-5" />
              </span>
              <div>
                <h3 className="text-[0.9375rem] font-bold">
                  {t(`home.steps.${stepIndex + 1}.title` as "home.steps.1.title")}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {t(`home.steps.${stepIndex + 1}.text` as "home.steps.1.text")}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {services.map(({ icon: Icon, key }) => (
          <div key={key} className="paper-card rounded-2xl p-5">
            <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-brand">
              <Icon className="size-5" />
            </span>
            <h3 className="mt-4 text-base font-bold tracking-tight">
              {t(`home.services.${key}.title` as "home.services.pickup.title")}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {t(`home.services.${key}.text` as "home.services.pickup.text")}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- CTA -- */

export async function CtaBand() {
  const { t } = await getServerI18n();
  const waNumber = siteConfig.whatsapp.replace(/[^\d]/g, "");

  return (
    <section className="pegboard relative overflow-hidden rounded-3xl px-6 py-10 text-white sm:px-10 sm:py-12">
      <div className="measure-rule absolute inset-x-0 top-0 text-brand opacity-40" />
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div>
          <p className="kicker text-brand">{t("home.cta.kicker")}</p>
          <h2 className="mt-3 max-w-xl font-display text-[2rem] leading-[1.05] sm:text-[2.5rem]">
            {t("home.cta.title")}
          </h2>
          <p className="mt-4 max-w-lg text-[0.9375rem] leading-relaxed text-white/70">
            {t("home.cta.text")}
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <Button asChild variant="brand" size="lg">
            <a href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`}>
              <Phone />
              {t("home.cta.call")}
              <span className="ms-1 font-normal opacity-80" dir="ltr">
                {siteConfig.phone}
              </span>
            </a>
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/25 bg-white/5 text-white hover:border-white/50 hover:bg-white/10 hover:text-white"
            >
              <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noreferrer">
                <MessageCircle />
                {t("home.cta.whatsapp")}
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/25 bg-white/5 text-white hover:border-white/50 hover:bg-white/10 hover:text-white"
            >
              <Link href="/contact">{t("home.cta.contact")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
