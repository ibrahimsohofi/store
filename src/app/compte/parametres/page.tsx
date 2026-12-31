import type { Metadata } from "next";
import { AccountNav } from "@/components/account/AccountNav";
import { LogoutButton } from "@/components/account/LogoutButton";
import { PasswordForm } from "@/components/account/PasswordForm";
import { ProfileForm } from "@/components/account/ProfileForm";
import { getServerI18n } from "@/lib/i18n/server";
import { requireAccount } from "@/lib/accounts";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: `${t("account.nav.settings")} — ${t("nav.account")}`,
    robots: { index: false, follow: false },
  };
}

export default async function AccountSettingsPage() {
  const { t } = await getServerI18n();
  const account = await requireAccount("/compte/parametres");

  return (
    <div className="container-shop pt-8 pb-10 md:pt-10">
      <header>
        <p className="kicker flex items-center gap-2 text-brand">
          <span className="h-px w-5 bg-brand" />
          {t("account.settings.kicker")}
        </p>
        <h1 className="mt-3 font-display text-[2.25rem] leading-[1.02] tracking-[-0.01em] text-navy sm:text-[2.75rem] dark:text-foreground">
          {t("account.settings.title")}
        </h1>
        <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-muted-foreground">
          {t("account.settings.lead")}
        </p>
        <div className="mt-6">
          <AccountNav active="settings" />
        </div>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-2 lg:items-start">
        <ProfileForm
          account={{
            fullName: account.fullName,
            phone: account.phone,
            email: account.email,
            city: account.city,
            address: account.address,
            deliveryMethod: account.deliveryMethod,
          }}
        />

        <div className="flex flex-col gap-5">
          <PasswordForm />

          <section className="paper-card rounded-2xl p-5 sm:p-6">
            <h2 className="kicker text-muted-foreground">{t("account.settings.session")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t("account.settings.sessionLead", { email: account.email })}
            </p>
            <LogoutButton className="mt-4 w-full sm:w-auto" />
          </section>
        </div>
      </div>
    </div>
  );
}
