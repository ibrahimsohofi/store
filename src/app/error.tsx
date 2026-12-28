"use client";

import { Home, RotateCcw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();

  useEffect(() => {
    console.error("[storefront] page error:", error.message, error.digest ?? "");
  }, [error]);

  return (
    <section className="container-shop py-16 md:py-24">
      <div className="paper-card mx-auto flex max-w-xl flex-col items-center gap-5 rounded-3xl px-6 py-14 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-due-soft text-due">
          <TriangleAlert className="size-8" />
        </span>
        <div>
          <p className="kicker text-brand">{t("error.kicker")}</p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-navy sm:text-4xl dark:text-foreground">
            {t("error.title")}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            {t("error.text")}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="brand" size="lg" onClick={() => reset()}>
            <RotateCcw />
            {t("common.retry")}
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">
              <Home />
              {t("common.backHome")}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
