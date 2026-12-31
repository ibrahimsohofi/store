"use client";

import { CircleAlert, CircleCheck, Loader2 } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type FieldKey = "name" | "contact" | "message";
type FieldErrors = Partial<Record<FieldKey, string>>;

export function ContactForm() {
  const { t } = useLanguage();
  const [values, setValues] = useState<Record<FieldKey, string>>({
    name: "",
    contact: "",
    message: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const setValue = (key: FieldKey, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFailed(false);
    setRateLimited(false);
    setUnavailable(false);
  };

  const errorText = (code: string | undefined) => {
    if (!code) return null;
    return t(`contact.form.${code}` as "contact.form.required");
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFailed(false);
    setRateLimited(false);
    setUnavailable(false);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data: { ok?: boolean; error?: string; fields?: FieldErrors } = await response
        .json()
        .catch(() => ({}));
      if (response.ok && data.ok) {
        setSent(true);
        setValues({ name: "", contact: "", message: "" });
      } else if (data.fields) {
        setErrors(data.fields);
      } else if (response.status === 429 || data.error === "rate_limited") {
        setRateLimited(true);
      } else if (data.error === "unavailable" || response.status === 503) {
        setUnavailable(true);
      } else {
        setFailed(true);
      }
    } catch {
      setFailed(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="paper-card flex flex-col items-center gap-4 rounded-2xl px-6 py-12 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-gain-soft text-gain">
          <CircleCheck className="size-7" />
        </span>
        <p className="max-w-sm text-sm leading-relaxed text-foreground">{t("contact.success")}</p>
        <Button variant="outline" onClick={() => setSent(false)}>
          {t("contact.send")}
        </Button>
      </div>
    );
  }

  const fieldClass = (bad?: string, extra?: string) =>
    cn(
      "border-border bg-card text-[0.9375rem]",
      bad && "border-destructive focus-visible:border-destructive",
      extra,
    );

  return (
    <form onSubmit={onSubmit} noValidate className="paper-card rounded-2xl p-5 sm:p-6">
      <h2 className="font-display text-[1.75rem] leading-none text-navy dark:text-foreground">
        {t("contact.form.title")}
      </h2>

      <div className="mt-5 grid gap-4">
        <div>
          <label htmlFor="contact-name" className="text-[0.8125rem] font-semibold">
            {t("contact.name")} <span className="text-brand">*</span>
          </label>
          <Input
            id="contact-name"
            autoComplete="name"
            value={values.name}
            onChange={(event) => setValue("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            className={cn("mt-1.5 h-11 rounded-xl", fieldClass(errors.name))}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs font-medium text-loss">{errorText(errors.name)}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-contact" className="text-[0.8125rem] font-semibold">
            {t("contact.contactField")} <span className="text-brand">*</span>
          </label>
          <Input
            id="contact-contact"
            dir="ltr"
            value={values.contact}
            onChange={(event) => setValue("contact", event.target.value)}
            aria-invalid={Boolean(errors.contact)}
            className={cn("mt-1.5 h-11 rounded-xl", fieldClass(errors.contact))}
          />
          {errors.contact && (
            <p className="mt-1.5 text-xs font-medium text-loss">{errorText(errors.contact)}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-message" className="text-[0.8125rem] font-semibold">
            {t("contact.message")} <span className="text-brand">*</span>
          </label>
          <Textarea
            id="contact-message"
            value={values.message}
            onChange={(event) => setValue("message", event.target.value)}
            placeholder={t("contact.messagePlaceholder")}
            aria-invalid={Boolean(errors.message)}
            className={cn("mt-1.5 min-h-32 rounded-xl px-3.5 py-3", fieldClass(errors.message))}
          />
          {errors.message && (
            <p className="mt-1.5 text-xs font-medium text-loss">{errorText(errors.message)}</p>
          )}
        </div>

        {failed && (
          <p className="flex items-start gap-2 rounded-xl border border-loss/30 bg-loss-soft px-3.5 py-3 text-xs font-medium leading-relaxed text-loss">
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            {t("contact.error")}
          </p>
        )}

        {rateLimited && (
          <p className="flex items-start gap-2 rounded-xl border border-due/30 bg-due-soft px-3.5 py-3 text-xs font-medium leading-relaxed text-due">
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            {t("contact.errorRateLimit")}
          </p>
        )}

        {unavailable && (
          <p className="flex items-start gap-2 rounded-xl border border-due/30 bg-due-soft px-3.5 py-3 text-xs font-medium leading-relaxed text-due">
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            {t("contact.errorUnavailable")}
          </p>
        )}

        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="animate-spin" />
              {t("contact.sending")}
            </>
          ) : (
            t("contact.send")
          )}
        </Button>
      </div>
    </form>
  );
}
