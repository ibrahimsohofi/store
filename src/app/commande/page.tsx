import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { getCurrentAccount } from "@/lib/accounts";
import { getServerI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return { title: t("cart.checkout") };
}

export default async function CheckoutPage() {
  const { t } = await getServerI18n();
  const account = await getCurrentAccount();

  return (
    <section className="container-shop pt-8 pb-10 md:pt-10">
      <p className="kicker flex items-center gap-2 text-brand">
        <span className="h-px w-5 bg-brand" />
        {t("checkout.kicker")}
      </p>
      <h1 className="mt-3 font-display text-[2.25rem] leading-[1.02] tracking-[-0.01em] text-navy sm:text-[3rem] dark:text-foreground">
        {t("checkout.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-muted-foreground">
        {t("checkout.lead")}
      </p>
      <div className="mt-8">
        <CheckoutForm
          defaults={
            account
              ? {
                  customerName: account.fullName,
                  phone: account.phone,
                  email: account.email,
                  city: account.city ?? "",
                  address: account.address ?? "",
                  deliveryMethod: account.deliveryMethod,
                  accountEmail: account.email,
                }
              : undefined
          }
        />
      </div>
    </section>
  );
}
