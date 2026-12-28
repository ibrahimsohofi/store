// Shop details shown in the header, footer and contact pages.
// Every value can be overridden from the environment so the shop can be configured
// without touching the code (see .env.example).

const env = (key: string, fallback: string) => {
  const value = process.env[key];
  return value && value.trim() !== "" ? value.trim() : fallback;
};

export const siteConfig = {
  name: "SOHOFI BRICO",
  tagline: "Quincaillerie · Droguerie · Sanitaire · Électricité",
  /** Public origin used for canonical URLs, sitemap, Open Graph and JSON-LD. */
  siteUrl: env("NEXT_PUBLIC_SITE_URL", "https://sohofibrico.ma").replace(/\/+$/, ""),
  phone: env("NEXT_PUBLIC_SHOP_PHONE", "+212 5 00 00 00 00"),
  whatsapp: env("NEXT_PUBLIC_SHOP_WHATSAPP", "+212 6 00 00 00 00"),
  email: env("NEXT_PUBLIC_SHOP_EMAIL", "contact@sohofibrico.ma"),
  addressLine: env("NEXT_PUBLIC_SHOP_ADDRESS", "Magasin SOHOFI BRICO, Maroc"),
  city: env("NEXT_PUBLIC_SHOP_CITY", "Maroc"),
  hours: env("NEXT_PUBLIC_SHOP_HOURS", "08:30 – 19:30"),
  hoursDays: env("NEXT_PUBLIC_SHOP_DAYS", "Lundi – Samedi"),
  currency: "MAD",
  orderPrefix: "SB",
  deliveryFeeNote: "Frais confirmés par le magasin",
} as const;

export type SiteConfig = typeof siteConfig;
