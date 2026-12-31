"use client";

import { CheckCircle2, CircleAlert, Loader2, Save } from "lucide-react";
import { useActionState, useState } from "react";
import { updateProfileAction, type ProfileState } from "@/app/account-actions";
import { TextField } from "@/components/account/TextField";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import type { DictionaryKey } from "@/lib/i18n";
import type { DeliveryMethod } from "@/lib/order-statuses";
import { cn } from "@/lib/utils";

export type ProfileAccount = {
  fullName: string;
  phone: string;
  email: string;
  city: string | null;
  address: string | null;
  deliveryMethod: DeliveryMethod;
};

export function ProfileForm({ account }: { account: ProfileAccount }) {
  const { t } = useLanguage();
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfileAction, {});
  const [form, setForm] = useState({
    fullName: account.fullName,
    phone: account.phone,
    city: account.city ?? "",
    address: account.address ?? "",
    deliveryMethod: account.deliveryMethod,
  });

  const set = (key: "fullName" | "phone" | "city" | "address") => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const fieldError = (name: string) =>
    state.fields?.[name] ? t(state.fields[name] as DictionaryKey) : undefined;

  const methods: { value: DeliveryMethod; label: string }[] = [
    { value: "pickup", label: t("checkout.pickup") },
    { value: "delivery", label: t("checkout.delivery") },
  ];

  return (
    <form action={action} noValidate className="paper-card rounded-2xl p-5 sm:p-6">
      <h2 className="font-display text-[1.75rem] leading-none text-navy dark:text-foreground">
        {t("account.settings.profile")}
      </h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <TextField
          id="profile-name"
          name="fullName"
          autoComplete="name"
          label={t("account.field.fullName")}
          required
          value={form.fullName}
          onChange={set("fullName")}
          error={fieldError("fullName")}
        />
        <TextField
          id="profile-phone"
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
        <div className="sm:col-span-2">
          <TextField
            id="profile-email"
            name="email"
            type="email"
            dir="ltr"
            label={t("account.field.email")}
            value={account.email}
            disabled
            readOnly
            hint={t("account.settings.emailLocked")}
          />
        </div>
        <TextField
          id="profile-city"
          name="city"
          autoComplete="address-level2"
          label={t("account.field.city")}
          aside={t("common.optional")}
          value={form.city}
          onChange={set("city")}
          error={fieldError("city")}
        />
        <TextField
          id="profile-address"
          name="address"
          autoComplete="street-address"
          label={t("account.field.address")}
          aside={t("common.optional")}
          value={form.address}
          onChange={set("address")}
          error={fieldError("address")}
        />
      </div>

      <fieldset className="mt-5">
        <legend className="text-[0.8125rem] font-semibold">{t("account.field.delivery")}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {methods.map((method) => {
            const active = form.deliveryMethod === method.value;
            return (
              <label
                key={method.value}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-medium transition-colors",
                  active
                    ? "border-brand/50 bg-accent text-accent-foreground"
                    : "border-border bg-card text-foreground hover:border-brand/40",
                )}
              >
                <input
                  type="radio"
                  name="deliveryMethod"
                  value={method.value}
                  checked={active}
                  onChange={() => setForm((current) => ({ ...current, deliveryMethod: method.value }))}
                  className="size-4 accent-brand"
                />
                {method.label}
              </label>
            );
          })}
        </div>
      </fieldset>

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
          {t("account.settings.profileDone")}
        </p>
      )}

      <Button type="submit" variant="brand" size="lg" className="mt-5" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" />
            {t("account.settings.saving")}
          </>
        ) : (
          <>
            <Save />
            {t("account.settings.save")}
          </>
        )}
      </Button>
    </form>
  );
}
