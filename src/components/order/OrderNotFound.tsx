import { PackageSearch } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getServerI18n } from "@/lib/i18n/server";

export async function OrderNotFound({ number }: { number?: string }) {
  const { t } = await getServerI18n();
  return (
    <section className="container-shop py-12 md:py-16">
      <div className="paper-card mx-auto flex max-w-xl flex-col items-center gap-5 rounded-3xl px-6 py-14 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-accent text-brand">
          <PackageSearch className="size-8" />
        </span>
        <div>
          <p className="kicker text-brand">{t("order.notFound.kicker")}</p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-navy sm:text-4xl dark:text-foreground">
            {t("order.notFound.title")}
          </h1>
          {number && (
            <p className="mt-2 font-mono text-sm text-muted-foreground" dir="ltr">
              {number}
            </p>
          )}
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            {t("order.notFound.text")}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="brand" size="lg">
            <Link href="/suivi">{t("order.retry")}</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/contact">{t("nav.contact")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
