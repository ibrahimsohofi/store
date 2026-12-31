"use client";

import { CheckCircle2, CircleAlert, KeyRound, Loader2 } from "lucide-react";
import { useActionState } from "react";
import { changePasswordAction, type ProfileState } from "@/app/account-actions";
import { TextField } from "@/components/account/TextField";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import type { DictionaryKey } from "@/lib/i18n";

export function PasswordForm() {
  const { t } = useLanguage();
  const [state, action, pending] = useActionState<ProfileState, FormData>(changePasswordAction, {});

  const fieldError = (name: string) =>
    state.fields?.[name] ? t(state.fields[name] as DictionaryKey) : undefined;

  return (
    <form action={action} noValidate className="paper-card rounded-2xl p-5 sm:p-6">
      <h2 className="font-display text-[1.75rem] leading-none text-navy dark:text-foreground">
        {t("account.settings.password")}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {t("account.settings.passwordLead")}
      </p>

      <div className="mt-5 flex flex-col gap-4">
        <TextField
          id="password-current"
          name="current"
          type="password"
          autoComplete="current-password"
          label={t("account.settings.currentPassword")}
          required
          error={fieldError("current")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="password-next"
            name="next"
            type="password"
            autoComplete="new-password"
            label={t("account.settings.newPassword")}
            required
            hint={t("account.field.passwordHint")}
            error={fieldError("next")}
          />
          <TextField
            id="password-confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            label={t("account.settings.confirmPassword")}
            required
            error={fieldError("confirm")}
          />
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
      {state.done && !state.error && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-gain/30 bg-gain-soft px-3.5 py-3 text-xs font-medium leading-relaxed text-gain">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          {t("account.settings.passwordDone")}
        </p>
      )}

      <Button type="submit" variant="outline" size="lg" className="mt-5" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" />
            {t("account.settings.changingPassword")}
          </>
        ) : (
          <>
            <KeyRound />
            {t("account.settings.changePassword")}
          </>
        )}
      </Button>
    </form>
  );
}
