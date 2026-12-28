import { RefreshCw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { getServerI18n } from "@/lib/i18n/server";

export async function CatalogueUnavailable({ className }: { className?: string }) {
  const { t } = await getServerI18n();
  return (
    <div
      className={
        className ??
        "paper-card flex flex-col items-center gap-4 rounded-2xl border-due/30 px-6 py-14 text-center"
      }
    >
      <span className="flex size-14 items-center justify-center rounded-2xl bg-due-soft text-due">
        <TriangleAlert className="size-6" />
      </span>
      <div>
        <h2 className="text-lg font-bold tracking-tight">{t("common.unavailable.title")}</h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t("common.unavailable.text")}
        </p>
      </div>
      <Link
        href="/catalogue"
        className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold transition-colors hover:bg-secondary"
      >
        <RefreshCw className="size-4" />
        {t("common.retry")}
      </Link>
    </div>
  );
}
