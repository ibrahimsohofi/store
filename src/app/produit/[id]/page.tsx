import { ArrowRight, MessageCircle, Store, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionHeading } from "@/components/home/HomeSections";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { JsonLd } from "@/components/seo/JsonLd";
import { PriceLabel } from "@/components/shop/PriceLabel";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { ProductGridSkeleton } from "@/components/shop/ProductGridSkeleton";
import { ProductVisual } from "@/components/shop/ProductVisual";
import { StockPill } from "@/components/shop/StockPill";
import { getProduct, getRelatedProducts, type ProductDetailData } from "@/lib/catalogue";
import { categoryVisual } from "@/lib/categories";
import { formatPrice, refLabel, stockState } from "@/lib/format";
import { localized } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import { productBreadcrumbJsonLd, productJsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const productId = Number.parseInt(id, 10);
  const product = Number.isFinite(productId) && productId > 0 ? await getProduct(productId) : null;
  if (!product) {
    return { title: "Produit introuvable", robots: { index: false, follow: true } };
  }
  const { lang } = await getServerI18n();
  const name = localized(product.name, product.name_fr, product.name_ar, lang);
  const categoryLabel = product.category_id
    ? localized(
        product.category_name ?? "",
        product.category_name_fr,
        product.category_name_ar,
        lang,
      )
    : "";
  const productDescription = localized(
    product.description ?? "",
    product.description_fr,
    product.description_ar,
    lang,
  ).trim();
  const priceText = formatPrice(product.selling_price, lang);
  const description = (
    productDescription ||
    `${name}${categoryLabel ? ` — ${categoryLabel}` : ""} · ${priceText} · Retrait au magasin ou livraison avec SOHOFI BRICO.`
  ).slice(0, 300);
  const url = `/produit/${product.id}`;
  const title = `${name} — ${priceText}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: `${title} — SOHOFI BRICO`,
      description,
      images: [{ url: "/sohofibrico_icon.webp", width: 512, height: 512, alt: name }],
    },
    twitter: {
      card: "summary",
      title: `${title} — SOHOFI BRICO`,
      description,
      images: ["/sohofibrico_icon.webp"],
    },
  };
}

async function RelatedProducts({
  product,
  categoryHref,
}: {
  product: ProductDetailData;
  categoryHref: string | null;
}) {
  const { t } = await getServerI18n();
  const related = await getRelatedProducts(product, 4);
  if (related.length === 0) return null;

  return (
    <section className="mt-16">
      <SectionHeading
        kicker={t("product.relatedKicker")}
        title={
          <>
            {t("product.related").replace(/\.$/, "")}
            <span className="text-brand">.</span>
          </>
        }
        action={categoryHref ? { href: categoryHref, label: t("product.backToRayon") } : undefined}
      />
      <div className="mt-7">
        <ProductGrid products={related} />
      </div>
    </section>
  );
}

function SpecRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border/70 py-2.5 last:border-0">
      <dt className="text-[0.8125rem] text-muted-foreground">{label}</dt>
      <dd className="text-end text-[0.875rem] font-semibold text-foreground">{children}</dd>
    </div>
  );
}

export default async function ProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const productId = Number.parseInt(id, 10);
  const product = Number.isFinite(productId) && productId > 0 ? await getProduct(productId) : null;
  if (!product) notFound();

  const { t, lang } = await getServerI18n();

  const visual = categoryVisual(product.category_id ?? 0, product.category_name ?? product.name);
  const CategoryIcon = visual.icon;
  const categoryLabel = product.category_id
    ? localized(product.category_name ?? "", product.category_name_fr, product.category_name_ar, lang)
    : "";
  const state = stockState(product);

  const name = localized(product.name, product.name_fr, product.name_ar, lang);
  const description = localized(
    product.description ?? "",
    product.description_fr,
    product.description_ar,
    lang,
  ).trim();
  const categoryDescription = localized(
    product.category_description ?? "",
    product.category_description_fr,
    product.category_description_ar,
    lang,
  ).trim();
  const aboutText = description || categoryDescription || t("product.aboutFallback");

  const unitLabel = product.unit === "piece" ? t("common.piece") : product.unit;
  const stockLine =
    state === "in"
      ? t(product.remaining_stock === 1 ? "product.stock.available.one" : "product.stock.available.other", {
          count: product.remaining_stock,
        })
      : state === "low"
        ? t("product.stock.lowLeft", { count: product.remaining_stock })
        : t("product.stock.out");

  return (
    <div className="container-shop pt-6 pb-10 md:pt-8">
      <JsonLd
        data={[
          productJsonLd(
            product,
            name,
            categoryLabel,
            product.category_id ? `/catalogue?category=${visual.slug}` : null,
          ),
          productBreadcrumbJsonLd(
            product.id,
            name,
            product.category_id
              ? { label: categoryLabel, path: `/catalogue?category=${visual.slug}` }
              : undefined,
          ),
        ]}
      />
      <nav className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-brand">
          {t("nav.home")}
        </Link>
        <span className="opacity-40">/</span>
        <Link href="/catalogue" className="transition-colors hover:text-brand">
          {t("nav.catalogue")}
        </Link>
        {product.category_id && (
          <>
            <span className="opacity-40">/</span>
            <Link
              href={`/catalogue?category=${visual.slug}`}
              className="transition-colors hover:text-brand"
            >
              {categoryLabel}
            </Link>
          </>
        )}
        <span className="opacity-40">/</span>
        <span className="font-mono text-foreground/70">{refLabel(product.id, lang)}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* ---------------------------------------------------------- visual -- */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="paper-card overflow-hidden rounded-3xl p-2.5 sm:p-3">
            <ProductVisual product={product} lang={lang} size="detail" showCategory={false} priority />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              { icon: Store, label: t("checkout.pickup") },
              { icon: Truck, label: t("checkout.delivery") },
              { icon: MessageCircle, label: t("home.services.quote.title") },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card px-2 py-3"
              >
                <Icon className="size-4 text-brand" />
                <span className="text-[0.6875rem] leading-tight font-semibold text-muted-foreground">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ----------------------------------------------------------- info -- */}
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            {product.category_id && (
              <Link
                href={`/catalogue?category=${visual.slug}`}
                style={{ ["--rayon" as string]: visual.color }}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/50"
              >
                <span className="rayon-solid size-1.5 rounded-full" />
                <CategoryIcon className="rayon-icon size-3.5" />
                {categoryLabel}
              </Link>
            )}
            <StockPill
              remaining_stock={product.remaining_stock}
              min_stock_level={product.min_stock_level}
              lang={lang}
            />
          </div>

          <h1 className="mt-4 text-[1.6rem] leading-[1.15] font-extrabold tracking-[-0.02em] text-foreground sm:text-[2.1rem]">
            {name}
          </h1>
          <p className="mt-2 font-mono text-xs tracking-wide text-muted-foreground">
            {refLabel(product.id, lang)}
          </p>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-border bg-paper px-5 py-4">
            <div>
              <p className="kicker text-muted-foreground">{t("product.unitPrice")}</p>
              <div className="mt-1.5">
                <PriceLabel price={product.selling_price} lang={lang} size="xl" />
              </div>
            </div>
            <div className="text-end">
              <p
                className={cn(
                  "text-sm font-bold",
                  state === "in" ? "text-gain" : state === "low" ? "text-due" : "text-loss",
                )}
              >
                {stockLine}
              </p>
              <p className="mt-1 max-w-[16rem] text-xs leading-snug text-muted-foreground">
                {product.selling_price <= 1
                  ? t("product.quoteNote")
                  : t("product.delivery")}
              </p>
            </div>
          </div>

          <ProductPurchase
            product={{
              id: product.id,
              name: product.name,
              unit: product.unit,
              selling_price: product.selling_price,
              remaining_stock: product.remaining_stock,
              min_stock_level: product.min_stock_level,
              category_id: product.category_id,
              category_name: product.category_name,
            }}
          />

          {/* specs */}
          <div className="paper-card mt-8 rounded-2xl p-5 sm:p-6">
            <h2 className="kicker text-muted-foreground">{t("product.specs")}</h2>
            <dl className="mt-3">
              <SpecRow label={t("product.spec.reference")}>
                <span className="font-mono">{product.id}</span>
              </SpecRow>
              {product.category_id && (
                <SpecRow label={t("product.spec.rayon")}>
                  <Link
                    href={`/catalogue?category=${visual.slug}`}
                    className="text-brand hover:underline"
                  >
                    {categoryLabel}
                  </Link>
                </SpecRow>
              )}
              <SpecRow label={t("product.spec.unit")}>{unitLabel}</SpecRow>
              {product.brand && <SpecRow label={t("product.spec.brand")}>{product.brand}</SpecRow>}
              {product.barcode && (
                <SpecRow label={t("product.spec.barcode")}>
                  <span className="font-mono">{product.barcode}</span>
                </SpecRow>
              )}
              {product.sku && (
                <SpecRow label={t("product.spec.sku")}>
                  <span className="font-mono">{product.sku}</span>
                </SpecRow>
              )}
              {product.warranty_months !== null && product.warranty_months > 0 && (
                <SpecRow label={t("product.spec.warranty")}>
                  {t("product.warrantyMonths", { count: product.warranty_months })}
                </SpecRow>
              )}
              {product.weight !== null && product.weight > 0 && (
                <SpecRow label={t("product.spec.weight")}>
                  <span dir="ltr">{product.weight} kg</span>
                </SpecRow>
              )}
              {product.dimensions && (
                <SpecRow label={t("product.spec.dimensions")}>{product.dimensions}</SpecRow>
              )}
              <SpecRow label={t("product.spec.status")}>
                <StockPill
                  remaining_stock={product.remaining_stock}
                  min_stock_level={product.min_stock_level}
                  lang={lang}
                  variant="text"
                />
              </SpecRow>
            </dl>
          </div>

          {/* about */}
          <div className="mt-4 rounded-2xl border border-dashed border-border bg-paper px-5 py-5 sm:px-6">
            <h2 className="font-display text-[1.6rem] leading-tight text-navy dark:text-foreground">
              {t("product.about")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{aboutText}</p>
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------- related -- */}
      <Suspense fallback={<ProductGridSkeleton count={4} className="mt-16" />}>
        <RelatedProducts
          product={product}
          categoryHref={product.category_id ? `/catalogue?category=${visual.slug}` : null}
        />
      </Suspense>

      {siteConfig.phone && (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          {t("order.contact")}{" "}
          <a
            href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`}
            dir="ltr"
            className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
          >
            {siteConfig.phone}
            <ArrowRight className="size-3.5 rtl:rotate-180" />
          </a>
        </p>
      )}
    </div>
  );
}
