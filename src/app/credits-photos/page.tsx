import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import creditsData from "../../../public/products/credits.json";
import { getServerI18n } from "@/lib/i18n/server";
import { PRODUCT_PHOTOS } from "@/lib/product-photos";

export const dynamic = "force-dynamic";

type Credit = { title?: string; license?: string | null; artist?: string | null; page?: string | null };

const credits = creditsData as Record<string, Credit>;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return { title: t("credits.title"), description: t("credits.lead"), robots: { index: false } };
}

/** Human label for a photo slug ("chauffe_eau" → "Chauffe eau"). */
function slugLabel(slug: string): string {
  return slug.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
}

export default async function PhotoCreditsPage() {
  const { t } = await getServerI18n();
  const rows: { slug: string; credit: Credit }[] = [];
  for (const slug of PRODUCT_PHOTOS) {
    const credit = credits[slug];
    if (credit) rows.push({ slug, credit });
  }

  return (
    <>
      <section className="pegboard relative overflow-hidden text-white">
        <div className="container-shop py-10 md:py-14">
          <p className="kicker flex items-center gap-2 text-brand">
            <span className="h-px w-6 bg-brand" />
            {t("credits.kicker")}
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[2.3rem] leading-[1.05] tracking-[-0.015em] sm:text-5xl">
            {t("credits.title")}
          </h1>
          <p className="mt-5 max-w-2xl text-[0.9375rem] leading-relaxed text-white/72">
            {t("credits.lead")}
          </p>
        </div>
      </section>

      <section className="container-shop py-10 md:py-14">
        <div className="paper-card overflow-hidden rounded-3xl">
          <div className="hidden border-b border-border/70 px-5 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground md:grid md:grid-cols-[1fr_1.6fr_1fr_0.8fr] md:gap-4">
            <span>{t("credits.photo")}</span>
            <span>{t("credits.source")}</span>
            <span>{t("credits.author")}</span>
            <span>{t("credits.license")}</span>
          </div>
          <ul className="divide-y divide-border/60">
            {rows.map(({ slug, credit }) => (
              <li
                key={slug}
                className="grid gap-1 px-5 py-3 text-sm md:grid-cols-[1fr_1.6fr_1fr_0.8fr] md:items-center md:gap-4"
              >
                <span className="font-semibold text-foreground">{slugLabel(slug)}</span>
                <span className="text-muted-foreground">
                  {credit.page ? (
                    <a
                      href={credit.page}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 underline-offset-2 hover:text-foreground hover:underline"
                    >
                      {credit.title || slug}
                      <ExternalLink className="size-3.5 shrink-0" />
                    </a>
                  ) : (
                    credit.title || slug
                  )}
                </span>
                <span className="text-muted-foreground">{credit.artist || t("credits.unknown")}</span>
                <span className="text-muted-foreground">{credit.license || t("credits.unknown")}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          <Link href="/" className="underline-offset-2 hover:text-foreground hover:underline">
            {t("credits.back")}
          </Link>
        </p>
      </section>
    </>
  );
}
