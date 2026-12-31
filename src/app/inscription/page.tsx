import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthSide } from "@/components/account/AuthSide";
import { SignupForm } from "@/components/account/SignupForm";
import { safeNextPath } from "@/lib/account-validation";
import { getCurrentAccount } from "@/lib/accounts";
import { getServerI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t("nav.signup"),
    description: t("account.signup.lead"),
    robots: { index: false, follow: true },
  };
}

type Props = { searchParams: Promise<{ next?: string }> };

export default async function SignupPage({ searchParams }: Props) {
  const sp = await searchParams;
  const { t } = await getServerI18n();
  const next = sp.next ? safeNextPath(sp.next) : undefined;

  if (await getCurrentAccount()) redirect(next ?? "/compte");

  return (
    <section className="container-shop pt-8 pb-12 md:pt-10">
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-8">
        <div>
          <p className="kicker flex items-center gap-2 text-brand">
            <span className="h-px w-5 bg-brand" />
            {t("account.kicker")}
          </p>
          <h1 className="mt-3 font-display text-[2.25rem] leading-[1.02] tracking-[-0.01em] text-navy sm:text-[2.75rem] dark:text-foreground">
            {t("account.signup.title")}
          </h1>
          <p className="mt-3 max-w-lg text-[0.9375rem] leading-relaxed text-muted-foreground">
            {t("account.signup.lead")}
          </p>

          <div className="mt-6">
            <SignupForm next={next} />
          </div>
        </div>

        <AuthSide mode="signup" />
      </div>
    </section>
  );
}
