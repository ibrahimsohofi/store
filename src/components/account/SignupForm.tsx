"use client";

import { CircleAlert, Loader2, UserPlus } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { signupAction, type AuthState } from "@/app/account-actions";
import { TextField } from "@/components/account/TextField";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import type { DictionaryKey } from "@/lib/i18n";

export function SignupForm({ next }: { next?: string }) {
  const { t } = useLanguage();
  const [state, action, pending] = useActionState<AuthState, FormData>(signupAction, {});
  const [form, setForm] = useState({ fullName: "", phone: "", email: "" });

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const fieldError = (name: string) =>
    state.fields?.[name] ? t(state.fields[name] as DictionaryKey) : undefined;

  return (
    <form action={action} noValidate className="paper-card rounded-2xl p-5 sm:p-6">
      <input type="hidden" name="next" value={next ?? ""} />

      <div className="flex flex-col gap-4">
        <TextField
          id="signup-name"
          name="fullName"
          autoComplete="name"
          label={t("account.field.fullName")}
          required
          value={form.fullName}
          onChange={set("fullName")}
          error={fieldError("fullName")}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="signup-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            label={t("account.field.phone")}
            required
            value={form.phone}
            onChange={set("phone")}
            error={fieldError("phone")}
          />
          <TextField
            id="signup-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            dir="ltr"
            label={t("account.field.email")}
            required
            value={form.email}
            onChange={set("email")}
            error={fieldError("email")}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            label={t("account.field.password")}
            required
            hint={t("account.field.passwordHint")}
            error={fieldError("password")}
          />
          <TextField
            id="signup-confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            label={t("account.field.confirm")}
            required
            error={fieldError("confirm")}
          />
        </div>

        <div>
          <label htmlFor="signup-terms" className="flex items-start gap-2.5 text-sm leading-relaxed">
            <input
              id="signup-terms"
              name="terms"
              type="checkbox"
              className="mt-0.5 size-4 shrink-0 accent-brand"
              aria-invalid={Boolean(state.fields?.terms)}
            />
            <span className="text-muted-foreground">
              {t("account.terms.prefix")}{" "}
              <Link href="/cgv" className="font-semibold text-foreground underline-offset-2 hover:text-brand hover:underline">
                {t("account.terms.cgv")}
              </Link>{" "}
              {t("account.terms.and")}{" "}
              <Link
                href="/confidentialite"
                className="font-semibold text-foreground underline-offset-2 hover:text-brand hover:underline"
              >
                {t("account.terms.privacy")}
              </Link>
              .
            </span>
          </label>
          {state.fields?.terms && (
            <p className="mt-1.5 text-xs font-medium text-loss">{t(state.fields.terms)}</p>
          )}
        </div>
      </div>

      {state.error && (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-loss/30 bg-loss-soft px-3.5 py-3 text-xs font-medium leading-relaxed text-loss"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          {t(state.error)}
        </p>
      )}

      <Button type="submit" variant="brand" size="lg" className="mt-5 w-full" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" />
            {t("account.signup.submitting")}
          </>
        ) : (
          <>
            <UserPlus className="rtl:rotate-180" />
            {t("account.signup.submit")}
          </>
        )}
      </Button>

      <p className="mt-5 border-t border-border pt-4 text-center text-sm text-muted-foreground">
        {t("account.signup.haveAccount")}{" "}
        <Link
          href={next ? `/connexion?next=${encodeURIComponent(next)}` : "/connexion"}
          className="font-semibold text-brand underline-offset-2 hover:underline"
        >
          {t("account.signup.loginLink")}
        </Link>
      </p>
    </form>
  );
}
