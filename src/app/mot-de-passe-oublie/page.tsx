import { ArrowLeft, KeyRound, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getServerI18n } from "@/lib/i18n/server";
import { siteConfig } from "@/lib/site-config";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t("account.reset.title"),
    description: t("account.reset.lead"),
    robots: { index: false, follow: true },
  };
}

const STEPS = ["account.reset.step1", "account.reset.step2", "account.reset.step3"] as const;

export default async function ForgotPasswordPage() {
  const { t } = await getServerI18n();
  const waNumber = siteConfig.whatsapp.replace(/[^\d]/g, "");

  return (
    <section className="container-shop pt-10 pb-12 md:pt-12">
      <div className="paper-card mx-auto max-w-2xl rounded-3xl p-6 sm:p-8">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-brand">
          <KeyRound className="size-5" />
        </span>
        <p className="kicker mt-5 flex items-center gap-2 text-brand">
          <span className="h-px w-5 bg-brand" />
          {t("account.reset.kicker")}
        </p>
        <h1 className="mt-3 font-display text-[2.1rem] leading-[1.03] text-navy sm:text-[2.6rem] dark:text-foreground">
          {t("account.reset.title")}
        </h1>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">
          {t("account.reset.lead")}
        </p>

        <ol className="mt-6 grid gap-4">
          {STEPS.map((key, index) => (
            <li key={key} className="flex items-start gap-3.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-navy font-mono text-xs font-bold text-white">
                {index + 1}
              </span>
              <span className="pt-0.5 text-sm leading-relaxed text-foreground">{t(key)}</span>
            </li>
          ))}
        </ol>

        <div className="mt-7 flex flex-col gap-2.5 border-t border-border pt-6 sm:flex-row">
          <Button asChild variant="brand" size="lg" className="sm:flex-1">
            <a href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`}>
              <Phone />
              {t("account.reset.call")}
            </a>
          </Button>
          <Button asChild variant="outline" size="lg" className="sm:flex-1">
            <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noreferrer">
              <MessageCircle />
              {t("account.reset.cta")}
            </a>
          </Button>
        </div>

        <p className="mt-5 text-center text-sm">
          <Link
            href="/connexion"
            className="inline-flex items-center gap-1.5 font-semibold text-brand underline-offset-2 hover:underline"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
            {t("account.reset.back")}
          </Link>
        </p>
      </div>
    </section>
  );
}
