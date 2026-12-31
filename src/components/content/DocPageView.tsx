import { CalendarClock, ChevronRight, FileText } from "lucide-react";
import Link from "next/link";
import { SITE_DOCS, type DocSlug } from "@/content/site-docs";
import { getServerI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

const DOC_ORDER: DocSlug[] = ["livraison", "cgv", "confidentialite", "devis"];

export const DOC_HREF: Record<DocSlug, string> = {
  livraison: "/livraison",
  cgv: "/cgv",
  confidentialite: "/confidentialite",
  devis: "/devis",
};

/** Renders one of the long-form pages (CGV, confidentialité, livraison, devis). */
export async function DocPageView({ slug }: { slug: DocSlug }) {
  const { lang, t } = await getServerI18n();
  const doc = SITE_DOCS[slug][lang];

  return (
    <div className="container-shop pt-6 pb-12 md:pt-8">
      <nav
        aria-label={t("doc.kicker")}
        className="flex items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/" className="hover:text-brand">
          {t("nav.home")}
        </Link>
        <ChevronRight className="size-3 opacity-50 rtl:rotate-180" />
        <span className="font-medium text-foreground">{doc.kicker}</span>
      </nav>

      <header className="pegboard mt-4 rounded-3xl px-6 py-8 text-white sm:px-9 sm:py-10">
        <p className="kicker flex items-center gap-2 text-brand">
          <FileText className="size-4" />
          {t("doc.kicker")}
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[2.15rem] leading-[1.04] tracking-[-0.01em] sm:text-[2.75rem]">
          {doc.title}
        </h1>
        <div className="measure-rule mt-4 w-32 text-brand" />
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/72 sm:text-[0.9375rem]">
          {doc.lead}
        </p>
        {doc.updated && (
          <p className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[0.6875rem] font-medium text-white/65">
            <CalendarClock className="size-3.5" />
            {doc.updated}
          </p>
        )}
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_17rem] lg:items-start">
        <article className="paper-card rounded-3xl p-5 sm:p-8">
          {doc.sections.map((section, index) => (
            <section
              key={section.heading}
              className={cn(
                "space-y-3",
                index > 0 && "mt-7 border-t border-border pt-7",
              )}
            >
              <h2 className="font-display text-[1.4rem] leading-tight text-navy sm:text-[1.6rem] dark:text-foreground">
                {section.heading}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="space-y-2">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-[0.9375rem] leading-relaxed text-muted-foreground"
                    >
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>

        <aside className="paper-card rounded-2xl p-5 lg:sticky lg:top-24">
          <p className="kicker text-muted-foreground">{t("doc.more")}</p>
          <ul className="mt-3 space-y-1">
            {DOC_ORDER.map((item) => {
              const active = item === slug;
              return (
                <li key={item}>
                  <Link
                    href={DOC_HREF[item]}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors",
                      active
                        ? "bg-accent font-semibold text-accent-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    {SITE_DOCS[item][lang].kicker}
                    <ChevronRight className="size-3.5 opacity-40 rtl:rotate-180" />
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/faq"
                className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {t("footer.faq")}
                <ChevronRight className="size-3.5 opacity-40 rtl:rotate-180" />
              </Link>
            </li>
          </ul>
          <Link
            href="/contact"
            className="mt-4 flex items-center justify-center rounded-xl border border-border px-3 py-2 text-sm font-semibold text-brand transition-colors hover:border-brand/40 hover:bg-accent"
          >
            {t("faq.contact")}
          </Link>
        </aside>
      </div>
    </div>
  );
}
