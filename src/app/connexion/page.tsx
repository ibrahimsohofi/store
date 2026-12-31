import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthSide } from "@/components/account/AuthSide";
import { LoginForm } from "@/components/account/LoginForm";
import { safeNextPath } from "@/lib/account-validation";
import { getCurrentAccount } from "@/lib/accounts";
import { getServerI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t("nav.login"),
    description: t("account.login.lead"),
    robots: { index: false, follow: true },
  };
}

type Props = { searchParams: Promise<{ next?: string; created?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const sp = await searchParams;
  const { t } = await getServerI18n();
  const next = sp.next ? safeNextPath(sp.next) : undefined;

  // Already signed in: no reason to show the form again.
  if (await getCurrentAccount()) redirect(next ?? "/compte");

  return (
    <section className="container-shop pt-8 pb-12 md:pt-10">
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-8">
        <div>
          <p className="kicker flex items-center gap-2 text-brand">
            <span className="h-px w-5 bg-brand" />
            {t("account.kicker")}
          </p>
          <h1 className="mt-3 font-display text-[2.25rem] leading-[1.02] tracking-[-0.01em] text-navy sm:text-[2.75rem] dark:text-foreground">
            {t("account.login.title")}
          </h1>
          <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-muted-foreground">
            {t("account.login.lead")}
          </p>

          <div className="mt-6">
            <LoginForm next={next} notice={sp.created ? t("account.login.created") : undefined} />
          </div>
        </div>

        <AuthSide mode="login" />
      </div>
    </section>
  );
}
