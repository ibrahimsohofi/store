import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header, Ticker } from "@/components/layout/Header";
import { AppProviders } from "@/components/providers/AppProviders";
import { accountSummary, getCurrentAccount } from "@/lib/accounts";
import { getCategories } from "@/lib/catalogue";
import { dirFor } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";
import { toRayonLinks } from "@/lib/nav";
import { siteConfig } from "@/lib/site-config";

const SITE_DESCRIPTION =
  "Boutique en ligne SOHOFI BRICO : quincaillerie, droguerie, sanitaire, électricité, peinture et outillage. Prix en dirhams, stock réel du magasin, retrait au magasin ou livraison.";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: "SOHOFI BRICO — Quincaillerie & droguerie en ligne",
    template: "%s — SOHOFI BRICO",
  },
  description: SITE_DESCRIPTION,
  applicationName: siteConfig.name,
  keywords: [
    "quincaillerie",
    "droguerie",
    "bricolage",
    "outillage",
    "sanitaire",
    "électricité",
    "peinture",
    "SOHOFI BRICO",
    "Maroc",
    "MAD",
  ],
  authors: [{ name: siteConfig.name, url: siteConfig.siteUrl }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "shopping",
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg", apple: "/sohofibrico_icon.webp" },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: "fr_MA",
    alternateLocale: ["ar_MA"],
    url: "/",
    title: "SOHOFI BRICO — Quincaillerie & droguerie en ligne",
    description: SITE_DESCRIPTION,
    images: [{ url: "/sohofibrico_icon.webp", width: 512, height: 512, alt: "SOHOFI BRICO" }],
  },
  twitter: {
    card: "summary",
    title: "SOHOFI BRICO — Quincaillerie & droguerie en ligne",
    description: SITE_DESCRIPTION,
    images: ["/sohofibrico_icon.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#07294D",
  width: "device-width",
  initialScale: 1,
};

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=Noto+Kufi+Arabic:wght@500;600;700&family=Schibsted+Grotesk:wght@400;500;600;700;800&display=swap";

// Theme before first paint (same localStorage key as the manager apps).
const THEME_SCRIPT = `try{if(JSON.parse(localStorage.getItem("darkMode")||"false")===true){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}}catch(e){}`;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [lang, categories, account] = await Promise.all([
    getLang(),
    getCategories(),
    getCurrentAccount(),
  ]);
  const rayons = toRayonLinks(categories);
  const accountInfo = account ? accountSummary(account) : null;

  return (
    <html lang={lang} dir={dirFor(lang)} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col bg-background text-foreground antialiased">
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONT_HREF} precedence="default" />
        <Script id="theme-init" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
        >
          {lang === "ar" ? "الانتقال إلى المحتوى" : "Aller au contenu"}
        </a>
        <AppProviders initialLang={lang}>
          <Ticker />
          <Header rayons={rayons} account={accountInfo} />
          <main id="contenu" className="flex-1 outline-none">
            {children}
          </main>
          <Footer rayons={rayons} />
        </AppProviders>
        <Script src="/same-preview.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
