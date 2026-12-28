import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header, Ticker } from "@/components/layout/Header";
import { AppProviders } from "@/components/providers/AppProviders";
import { getCategories } from "@/lib/catalogue";
import { dirFor } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";
import { toRayonLinks } from "@/lib/nav";

export const metadata: Metadata = {
  title: {
    default: "SOHOFI BRICO — Quincaillerie & droguerie en ligne",
    template: "%s — SOHOFI BRICO",
  },
  description:
    "Boutique en ligne SOHOFI BRICO : quincaillerie, droguerie, sanitaire, électricité, peinture et outillage. Prix en dirhams, stock réel du magasin, retrait au magasin ou livraison.",
  applicationName: "SOHOFI BRICO",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  manifest: "/manifest.json",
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
  const [lang, categories] = await Promise.all([getLang(), getCategories()]);
  const rayons = toRayonLinks(categories);

  return (
    <html lang={lang} dir={dirFor(lang)} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col bg-background text-foreground antialiased">
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONT_HREF} precedence="default" />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <AppProviders initialLang={lang}>
          <Ticker />
          <Header rayons={rayons} />
          <main className="flex-1">{children}</main>
          <Footer rayons={rayons} />
        </AppProviders>
        <Script src="/same-preview.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
