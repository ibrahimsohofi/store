import { ArrowRight, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { HeroSearch } from "@/components/home/HeroSearch";
import {
  CtaBand,
  HeroPicks,
  HeroStats,
  RayonTiles,
  SectionHeading,
  ServicesSection,
} from "@/components/home/HomeSections";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { Button } from "@/components/ui/button";
import {
  getArrivals,
  getBudgetPicks,
  getCatalogueStats,
  getCategories,
  getHeroPicks,
} from "@/lib/catalogue";
import { getServerI18n } from "@/lib/i18n/server";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { t } = await getServerI18n();
  const [categories, stats, picks, arrivals, budget] = await Promise.all([
    getCategories(),
    getCatalogueStats(),
    getHeroPicks(),
    getArrivals(8),
    getBudgetPicks(8),
  ]);
  const catalogueDown = categories.length === 0;

  return (
    <>
      {/* Site-wide structured data lives on the home page, not in the layout: the layout is
          re-rendered on client navigations and React does not allow <script> there. */}
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      {/* ------------------------------------------------------------- hero -- */}
      <section className="pegboard relative overflow-hidden text-white">
        <div className="container-shop relative py-12 md:py-16 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="kicker flex items-center gap-2 text-brand">
                <span className="h-px w-6 bg-brand" />
                {t("home.hero.kicker")}
              </p>
              <h1 className="mt-5 font-display text-[2.75rem] leading-[1.02] tracking-[-0.015em] sm:text-6xl lg:text-[4.25rem]">
                {t("home.hero.titleLead")}
                <br />
                <span className="display-italic text-brand italic">{t("home.hero.titleAccent")}</span>
              </h1>
              <div className="measure-rule mt-5 w-40 text-brand" />
              <p className="mt-6 max-w-xl text-[0.9375rem] leading-relaxed text-white/72 sm:text-base">
                {t("home.hero.lead")}
              </p>

              <HeroSearch className="mt-7 max-w-xl" />

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button asChild variant="brand" size="lg">
                  <Link href="/catalogue">
                    {t("home.hero.ctaCatalogue")}
                    <ArrowRight className="rtl:rotate-180" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-white/25 bg-white/5 text-white hover:border-white/50 hover:bg-white/10 hover:text-white"
                >
                  <Link href="#rayons">{t("home.hero.ctaRayons")}</Link>
                </Button>
              </div>
            </div>

            <HeroPicks picks={picks} />
          </div>

          {!catalogueDown && (
            <HeroStats total={stats.total} available={stats.available} rayons={categories.length} />
          )}
        </div>
      </section>

      {catalogueDown && (
        <section className="container-shop pt-12">
          <div className="paper-card flex items-start gap-4 rounded-2xl border-due/30 p-6">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-due-soft text-due">
              <TriangleAlert className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-bold">{t("common.unavailable.title")}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {t("common.unavailable.text")}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ----------------------------------------------------------- rayons -- */}
      {!catalogueDown && (
        <>
          <section id="rayons" className="container-shop scroll-mt-24 pt-16 md:pt-20">
            <SectionHeading
              kicker={t("home.rayons.kicker")}
              title={
                <>
                  {t("home.rayons.title").replace(/\.$/, "")}
                  <span className="text-brand">.</span>
                </>
              }
              lead={t("home.rayons.lead")}
              action={{ href: "/catalogue", label: t("home.hero.ctaCatalogue") }}
            />
            <div className="mt-8">
              <RayonTiles categories={categories} />
            </div>
          </section>

          {/* -------------------------------------------------------- arrivals -- */}
          {arrivals.length > 0 && (
            <section className="container-shop pt-16 md:pt-20">
              <SectionHeading
                kicker={t("home.arrivals.kicker")}
                title={
                  <>
                    {t("home.arrivals.title").replace(/\.$/, "")}
                    <span className="text-brand">.</span>
                  </>
                }
                lead={t("home.arrivals.lead")}
                action={{ href: "/catalogue?sort=newest", label: t("common.viewAll") }}
              />
              <div className="mt-8">
                <ProductGrid products={arrivals} />
              </div>
            </section>
          )}

          {/* ---------------------------------------------------------- budget -- */}
          {budget.length > 0 && (
            <section className="mt-16 md:mt-20">
              <div className="container-shop">
                <div className="rounded-3xl border border-border bg-paper px-5 py-8 sm:px-8 sm:py-10">
                  <SectionHeading
                    kicker={t("home.budget.kicker")}
                    title={
                      <>
                        {t("home.budget.title").replace(/\.$/, "")}
                        <span className="text-brand">.</span>
                      </>
                    }
                    lead={t("home.budget.lead")}
                    action={{
                      href: "/catalogue?max=50&sort=price_asc",
                      label: t("common.viewAll"),
                    }}
                  />
                  <div className="mt-8">
                    <ProductGrid products={budget} eager />
                  </div>
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* ---------------------------------------------------------- services -- */}
      <section className="container-shop pt-16 md:pt-20">
        <ServicesSection />
      </section>

      {/* --------------------------------------------------------------- CTA -- */}
      <section className="container-shop pt-16 md:pt-20">
        <CtaBand />
      </section>
    </>
  );
}
