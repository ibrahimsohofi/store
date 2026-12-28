import { MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { TrackingForm } from "@/components/order/TrackingForm";
import { getServerI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return { title: t("nav.tracking") };
}

export default async function TrackingPage() {
  const { t } = await getServerI18n();

  return (
    <section className="container-shop pt-10 pb-12 md:pt-12">
      <div className="paper-card mx-auto max-w-2xl rounded-3xl p-6 sm:p-8">
        <p className="kicker flex items-center gap-2 text-brand">
          <span className="h-px w-5 bg-brand" />
          {t("tracking.kicker")}
        </p>
        <h1 className="mt-3 font-display text-[2.1rem] leading-[1.03] text-navy sm:text-[2.6rem] dark:text-foreground">
          {t("tracking.title")}
        </h1>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">
          {t("tracking.lead")}
        </p>
        <TrackingForm className="mt-6" />
        <p className="mt-6 flex items-center gap-2 border-t border-border pt-5 text-sm text-muted-foreground">
          <MessageCircle className="size-4 text-brand" />
          {t("order.contact")}{" "}
          <Link href="/contact" className="font-semibold text-brand hover:underline">
            {t("nav.contact")}
          </Link>
        </p>
      </div>
    </section>
  );
}
