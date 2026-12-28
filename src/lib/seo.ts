import { siteConfig } from "@/lib/site-config";
import { stockState } from "@/lib/format";
import type { ProductDetailData } from "@/lib/catalogue";

/** Absolute URL for a path (canonical links, JSON-LD, sitemap). */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.siteUrl}${clean === "/" ? "" : clean}`;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type JsonObject = Record<string, any>;

export function organizationJsonLd(): JsonObject {
  return {
    "@context": "https://schema.org",
    "@type": "HardwareStore",
    "@id": absoluteUrl("/#organization"),
    name: siteConfig.name,
    description:
      "Quincaillerie et droguerie à Casablanca : outillage, sanitaire, électricité, peinture, droguerie et visserie. Catalogue en ligne, stock réel.",
    url: absoluteUrl("/"),
    image: absoluteUrl("/sohofibrico_icon.webp"),
    logo: absoluteUrl("/sohofibrico_icon.webp"),
    telephone: siteConfig.phone,
    email: siteConfig.email,
    currenciesAccepted: "MAD",
    paymentAccepted: "Espèces, chèque, virement",
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.addressLine,
      addressCountry: "MA",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "08:30",
        closes: "19:30",
      },
    ],
  };
}

export function websiteJsonLd(): JsonObject {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: siteConfig.name,
    url: absoluteUrl("/"),
    inLanguage: ["fr-MA", "ar-MA"],
    publisher: { "@id": absoluteUrl("/#organization") },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl("/catalogue")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

const AVAILABILITY: Record<"in" | "low" | "out", string> = {
  in: "https://schema.org/InStock",
  low: "https://schema.org/LimitedAvailability",
  out: "https://schema.org/OutOfStock",
};

export function productJsonLd(
  product: ProductDetailData,
  displayName: string,
  categoryLabel: string,
  categoryPath: string | null,
): JsonObject {
  const state = stockState(product);
  const onRequest = Number(product.selling_price) <= 1;
  const description =
    product.description_fr || product.description || product.description_ar || displayName;

  const data: JsonObject = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": absoluteUrl(`/produit/${product.id}#product`),
    name: displayName,
    description,
    sku: product.sku || String(product.id),
    productID: String(product.id),
    category: categoryLabel || undefined,
    url: absoluteUrl(`/produit/${product.id}`),
    brand: { "@type": "Brand", name: product.brand || siteConfig.name },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/produit/${product.id}`),
      priceCurrency: "MAD",
      availability: AVAILABILITY[state],
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": absoluteUrl("/#organization") },
      ...(onRequest ? { priceSpecification: null } : { price: Number(product.selling_price) }),
    },
  };
  if (onRequest) {
    // No public price: the shop quotes it, an Offer without price stays valid with a range description.
    data.offers = {
      "@type": "Offer",
      url: absoluteUrl(`/produit/${product.id}`),
      priceCurrency: "MAD",
      availability: AVAILABILITY[state],
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": absoluteUrl("/#organization") },
      description: "Prix communiqué par le magasin sur demande (devis).",
    };
  }
  if (categoryPath && categoryLabel) {
    data.isRelatedTo = {
      "@type": "CollectionPage",
      name: categoryLabel,
      url: absoluteUrl(categoryPath),
    };
  }
  return data;
}

export function productBreadcrumbJsonLd(
  productId: number,
  displayName: string,
  category?: { label: string; path: string },
): JsonObject {
  const items = [
    { name: "Accueil", path: "/" },
    { name: "Catalogue", path: "/catalogue" },
    ...(category ? [{ name: category.label, path: category.path }] : []),
    { name: displayName, path: `/produit/${productId}` },
  ];
  return breadcrumbJsonLd(items);
}
