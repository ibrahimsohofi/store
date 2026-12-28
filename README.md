# SOHOFI BRICO — Boutique en ligne (`sohofibrico-website`)

Repository: <https://github.com/ibrahimsohofi/store> (`main`)

E-commerce storefront for **SOHOFI BRICO**, the Moroccan hardware shop (*quincaillerie / droguerie*).
Bilingual **French / Arabic (RTL)**, prices in **MAD**, light & dark mode, wired to the real stock of
the shop.

It reads the catalogue straight from the `products_manager` MySQL database (read-only: same 4 672
references, same prices, same stock levels as the shop's management apps) and stores its own orders
in a separate database, `sohofibrico_website`.

The original management suite (catalogue, sales, finances, launcher) now lives untouched in
[`manager/`](./manager) — see [`manager/README.md`](./manager/README.md). It can keep running
alongside: `cd manager && bun run dev`.

---

## What the site does

| Page | Path | Highlights |
| --- | --- | --- |
| Accueil | `/` | pegboard hero + live counters, search, 8 rayons, newest arrivals, picks under 50 DH, services, contact band |
| Catalogue | `/catalogue` | server-side search (name, reference, barcode, rayon), rayon / availability / price filters, 6 sort orders, pagination (24 / page), mobile filter sheet |
| Produit | `/produit/[id]` | blueprint tile per rayon, real price & stock, quantity stepper, add to cart or quote line, spec sheet, related products |
| Panier | `/panier` + cart sheet | persisted in `localStorage` (`sohofi_cart_v1`), stock-clamped quantities, quote lines for unpriced items |
| Commande | `/commande` | checkout form (pickup / delivery), server-side re-validation of prices & stock, order stored in MySQL |
| Confirmation | `/commande/[numero]` | order number (`SB-XXXXXX`), status timeline, items, totals, call / WhatsApp shortcuts |
| Suivi | `/suivi` | order lookup by number |
| À propos / Contact | `/a-propos`, `/contact` | shop story, rayons, contact form (stored in `contact_messages`) |
| Espace magasin | `/admin` | passcode-protected order inbox, status tabs + search, status changes (à confirmer → confirmée → prête → terminée / annulée) |

**Header typeahead:** typing 2+ characters in the search box queries `GET /api/search?q=`
(debounced 180 ms, stale responses aborted) and lists up to 6 matching references with their rayon
tile and price; ↑/↓ move, Enter opens the highlighted product or the full catalogue search page.

**SEO & sharing:** `sitemap.xml` (static pages, 8 rayons, all 4 672 products), `robots.txt`
(disallows `/admin`, `/api/`, `/panier`, `/commande`, `/suivi`), canonical URLs, Open Graph /
Twitter cards, `noindex` on `?q=` search pages, and schema.org JSON-LD: `HardwareStore` + `WebSite`
(site-wide), `Product` + `BreadcrumbList` (product pages), `BreadcrumbList` (rayons).

**Abuse guard:** the public POST endpoints are rate limited per IP in memory — 12 orders and 6
messages per 10 minutes — and answer `429` with a dedicated message in the UI.

**Product prices:** rows whose `selling_price` is `<= 1,00 DH` are treated as *Prix sur demande*
(the price was never entered in the shop's catalogue). They stay visible, can be added to the cart
as a **quote line**, and are excluded from price filters/sorts.

**Stock rule** (same as the shop apps): `remaining_stock = 0` → rupture · `<= min_stock_level` →
stock limité · otherwise en stock. The website never writes to the catalogue: stock is reserved
when the shop confirms the order (and bills it in SOHOFI Ventes).

## Stack

- Next.js 16 (App Router, server components) · React 19 · TypeScript
- Tailwind CSS 4 + shadcn/ui (customised) · lucide icons · sonner toasts
- MySQL / MariaDB via `mysql2` (pooled, parameterised queries)
- Server-side i18n with a `language` cookie (`fr` / `ar`, `dir="rtl"` in Arabic, Arabic fonts)
- Same brand DNA as the manager suite: navy `#07294D`, orange `#F76B03`, cream paper, Instrument
  Serif display + Schibsted Grotesk UI + IBM Plex Sans Arabic / Noto Kufi Arabic

## Getting started

```bash
bun install
cp .env.example .env    # then edit (DB login, shop phone, admin passcode…)
bun run dev             # ensure-db.mjs + next dev → http://localhost:3000
```

`bun run dev` runs [`scripts/ensure-db.mjs`](./scripts/ensure-db.mjs) first, which:

1. starts the local MariaDB / MySQL service when nothing listens on the configured port,
2. creates the `sohofibrico_website` database (`orders`, `order_items`, `contact_messages`),
3. imports `manager/databases/products_manager.sql` / `bricojamal.sql` when the shop databases are missing.

### Environment (`.env`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` | `localhost`, `3306`, `root`, *(empty)* | MySQL / MariaDB connection |
| `CATALOGUE_DB_NAME` | `products_manager` | catalogue read by the shop (read-only) |
| `WEBSITE_DB_NAME` | `sohofibrico_website` | website orders & messages |
| `ADMIN_PASSCODE` | `sohofi-brico` | `/admin` access code — **change it** |
| `NEXT_PUBLIC_SITE_URL` | `https://sohofibrico.ma` | public origin used for canonical URLs, sitemap, Open Graph and JSON-LD (set it to the real domain when deploying) |
| `NEXT_PUBLIC_SHOP_PHONE` / `_WHATSAPP` / `_EMAIL` / `_ADDRESS` / `_HOURS` | placeholders | shop details shown in the header CTA, footer and contact page |

### Other scripts

```bash
bun run build     # production build
bun run start     # serve the production build
bun run lint      # tsc --noEmit
bun run test      # bun test ./tests — 27 unit tests (format, validation, catalogue params/URLs)
```

### Smoke test (Playwright)

With the dev server running:

```bash
bunx playwright install chromium   # once
bun scripts/e2e-smoke.mjs          # 31 checks: typeahead, search, filters, cart, order, tracking, contact, FR/AR, dark, admin tabs/search, mobile
```

Screenshots are written to `/tmp/shots`. The script drives a real browser through the full
purchase flow and fails (exit 1) if any check breaks.

## Project layout

```
src/
  app/                 routes (home, catalogue, produit, panier, commande, suivi, contact, a-propos, admin)
  app/sitemap.ts       sitemap.xml (rayons + every active product)   app/robots.ts   robots.txt
  app/error.tsx        branded error boundary (retry / back home)
  app/api/             POST /api/orders, POST /api/contact, GET /api/search (typeahead)
  components/
    brand/             Logo, BrandLoader
    layout/            Header (ticker, nav, rayons menu, typeahead search, language, theme, cart), MobileNav, Footer
    home/              hero search, hero picks & stats, rayon tiles, services, CTA band
    shop/              ProductVisual (blueprint tile), ProductCard, ProductGrid, PriceLabel, StockPill, skeletons…
    catalogue/         filters, sort, mobile filter sheet, pagination, streaming skeleton
    cart/ checkout/ order/ contact/ product/ admin/
    providers/         LanguageProvider (cookie + refresh), ThemeProvider (localStorage `darkMode`), CartProvider
    seo/               JsonLd (schema.org script tag)
    ui/                shadcn/ui components (branded)
  lib/
    catalogue.ts       catalogue queries (categories, list, detail, related, suggestions, sitemap, stats)
    catalogue-shared.ts  sort/stock constants shared with client components
    catalogue-links.ts catalogue URL state helpers
    orders.ts          order validation & persistence (server-side price/stock re-check)
    rate-limit.ts      in-memory fixed-window limiter + client IP
    seo.ts             canonical URLs + schema.org builders
    db.ts              mysql2 pools (catalogue + website)
    i18n/              fr.ts, ar.ts dictionaries + server translator
tests/                 bun unit tests (format, order validation, catalogue params/URLs)
scripts/ensure-db.mjs  database bootstrap
scripts/e2e-smoke.mjs  Playwright end-to-end smoke run
manager/               original SOHOFI BRICO management suite (unchanged)
```

## Notes & next steps

- **Shop details** (phone, WhatsApp, email, address, hours) are placeholders in `.env` — fill them
  with the real ones.
- **Photos**: the catalogue rows reference Odoo export paths that are not present in the repository,
  so every product gets a deterministic blueprint tile tinted with its rayon colour. Drop real images
  in and they can be wired into `ProductVisual` per product if needed.
- **Arabic product names**: `products.name_ar` / `description_ar` are empty in the current catalogue;
  the site already prefers those columns when they are filled, otherwise it shows the French name.
- Netlify deployment: build with `bun run build`. A hosted MySQL reachable from the host is required
  (the local sandbox database is not reachable from the internet), and `NEXT_PUBLIC_SITE_URL`
  must point to the public domain so canonical URLs, the sitemap and JSON-LD are correct.
