import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { getServerI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return { title: t("cart.title") };
}

export default async function CartPage() {
  const { t } = await getServerI18n();

  return (
    <section className="container-shop pt-8 pb-10 md:pt-10">
      <p className="kicker flex items-center gap-2 text-brand">
        <span className="h-px w-5 bg-brand" />
        {t("cart.kicker")}
      </p>
      <h1 className="mt-3 font-display text-[2.25rem] leading-[1.02] tracking-[-0.01em] text-navy sm:text-[3rem] dark:text-foreground">
        {t("cart.title")}
        <span className="text-brand">.</span>
      </h1>
      <div className="mt-8">
        <CartView />
      </div>
    </section>
  );
}
