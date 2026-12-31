"use client";

import { CircleAlert, Loader2, LogIn } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction, type AuthState } from "@/app/account-actions";
import { TextField } from "@/components/account/TextField";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import type { DictionaryKey } from "@/lib/i18n";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const { t } = useLanguage();
  const [state, action, pending] = useActionState<AuthState, FormData>(loginAction, {});
  const [email, setEmail] = useState("");

  const fieldError = (name: string) =>
    state.fields?.[name] ? t(state.fields[name] as DictionaryKey) : undefined;

  return (
    <form action={action} noValidate className="paper-card rounded-2xl p-5 sm:p-6">
      <input type="hidden" name="next" value={next ?? ""} />

      {notice && (
        <p className="mb-4 flex items-start gap-2 rounded-xl border border-gain/30 bg-gain-soft px-3.5 py-3 text-xs font-medium leading-relaxed text-gain">
          {notice}
        </p>
      )}

      <div className="flex flex-col gap-4">
        <TextField
          id="login-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="ltr"
          label={t("account.field.email")}
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fieldError("email")}
        />

        <div>
          <TextField
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            label={t("account.field.password")}
            required
            error={fieldError("password")}
          />
          <p className="mt-2 text-end">
            <Link
              href="/mot-de-passe-oublie"
              className="text-xs font-semibold text-brand underline-offset-2 hover:underline"
            >
              {t("account.login.forgot")}
            </Link>
          </p>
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
            {t("account.login.submitting")}
          </>
        ) : (
          <>
            <LogIn className="rtl:rotate-180" />
            {t("account.login.submit")}
          </>
        )}
      </Button>

      <p className="mt-5 border-t border-border pt-4 text-center text-sm text-muted-foreground">
        {t("account.login.noAccount")}{" "}
        <Link
          href={next ? `/inscription?next=${encodeURIComponent(next)}` : "/inscription"}
          className="font-semibold text-brand underline-offset-2 hover:underline"
        >
          {t("account.login.createLink")}
        </Link>
      </p>
    </form>
  );
}
