import { CheckCircle2, LogIn, ShieldCheck } from "lucide-react";
import { getServerI18n } from "@/lib/i18n/server";

const BENEFITS = [
  "account.benefit.orders",
  "account.benefit.faster",
  "account.benefit.history",
  "account.benefit.track",
] as const;

/** Right-hand panel of the login / signup pages: what an account is for. */
export async function AuthSide({ mode }: { mode: "login" | "signup" }) {
  const { t } = await getServerI18n();
  const Icon = mode === "login" ? LogIn : ShieldCheck;

  return (
    <aside className="pegboard relative overflow-hidden rounded-3xl px-6 py-8 text-white sm:px-8 sm:py-9">
      <span className="absolute end-6 top-6 flex size-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-brand">
        <Icon className="size-5 rtl:rotate-180" />
      </span>
      <p className="kicker text-brand">{t("account.kicker")}</p>
      <h2 className="mt-3 max-w-sm font-display text-[1.9rem] leading-[1.05] tracking-[-0.01em] sm:text-[2.15rem]">
        {t("account.benefits.title")}
      </h2>
      <div className="measure-rule mt-4 w-28 text-brand" />
      <ul className="mt-6 space-y-3.5">
        {BENEFITS.map((key) => (
          <li key={key} className="flex items-start gap-2.5 text-sm leading-relaxed text-white/75">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
            {t(key)}
          </li>
        ))}
      </ul>    </aside>
  );
}
