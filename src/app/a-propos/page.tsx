import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, RayonTiles, SectionHeading } from "@/components/home/HomeSections";
import { Button } from "@/components/ui/button";
import { getCatalogueStats, getCategories } from "@/lib/catalogue";
import { formatNumber } from "@/lib/format";
import { getServerI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return { title: t("nav.about"), description: t("about.lead") };
}

export default async function AboutPage() {
  const { t, lang } = await getServerI18n();
  const [categories, stats] = await Promise.all([getCategories(), getCatalogueStats()]);

  const pillars = [
    { key: "p1", index: "01" },
    { key: "p2", index: "02" },
    { key: "p3", index: "03" },
  ] as const;

  const statItems = [
    { value: formatNumber(stats.total, lang), label: t("about.stats.refs") },
    { value: formatNumber(categories.length, lang), label: t("about.stats.rayons") },
    { value: formatNumber(stats.available, lang), label: t("about.stats.available") },
  ];

  return (
    <>
      {/* ------------------------------------------------------------- hero -- */}
      <section className="pegboard relative overflow-hidden text-white">
        <div className="container-shop py-12 md:py-16">
          <p className="kicker flex items-center gap-2 text-brand">
            <span className="h-px w-6 bg-brand" />
            {t("about.kicker")}
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-[2.6rem] leading-[1.02] tracking-[-0.015em] sm:text-6xl">
            {t("about.title")}
          </h1>
          <div className="measure-rule mt-5 w-40 text-brand" />
          <p className="mt-6 max-w-2xl text-[0.9375rem] leading-relaxed text-white/72 sm:text-base">
            {t("about.lead")}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="brand" size="lg">
              <Link href="/catalogue">
                {t("about.cta")}
                <ArrowRight className="rtl:rotate-180" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/25 bg-white/5 text-white hover:border-white/50 hover:bg-white/10 hover:text-white"
            >
              <Link href="/contact">{t("about.contactCta")}</Link>
            </Button>
          </div>

          {!Number.isNaN(stats.total) && (
            <dl className="mt-10 grid max-w-2xl grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur-sm">
              {statItems.map((item) => (
                <div key={item.label} className="bg-navy/55 px-4 py-4 sm:px-6 sm:py-5">
                  <dt className="kicker text-white/50">{item.label}</dt>
                  <dd className="tabular mt-2 font-display text-3xl leading-none sm:text-4xl">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------------- pillars -- */}
      <section className="container-shop pt-14 md:pt-16">
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
          {pillars.map((pillar) => (
            <article key={pillar.key} className="paper-card flex flex-col rounded-2xl p-6">
              <span className="font-mono text-xs font-bold text-brand">{pillar.index}</span>
              <h2 className="mt-3 text-lg leading-snug font-bold tracking-tight">
                {t(`about.${pillar.key}.title` as "about.p1.title")}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t(`about.${pillar.key}.text` as "about.p1.text")}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------------- rayons -- */}
      {categories.length > 0 && (
        <section className="container-shop pt-14 md:pt-16">
          <SectionHeading
            kicker={t("home.rayons.kicker")}
            title={
              <>
                {t("about.rayonsTitle").replace(/\.$/, "")}
                <span className="text-brand">.</span>
              </>
            }
            lead={t("home.rayons.lead")}
            action={{ href: "/catalogue", label: t("about.cta") }}
          />
          <div className="mt-8">
            <RayonTiles categories={categories} />
          </div>
        </section>
      )}

      {/* --------------------------------------------------------------- CTA -- */}
      <section className="container-shop pt-16 md:pt-20">
        <CtaBand />
      </section>
    </>
  );
}
