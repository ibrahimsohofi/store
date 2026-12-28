import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { getServerI18n } from "@/lib/i18n/server";
import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return { title: t("nav.contact") };
}

export default async function ContactPage() {
  const { t } = await getServerI18n();
  const waNumber = siteConfig.whatsapp.replace(/[^\d]/g, "");

  return (
    <section className="container-shop pt-8 pb-10 md:pt-10">
      <p className="kicker flex items-center gap-2 text-brand">
        <span className="h-px w-5 bg-brand" />
        {t("contact.kicker")}
      </p>
      <h1 className="mt-3 max-w-3xl font-display text-[2.25rem] leading-[1.02] tracking-[-0.01em] text-navy sm:text-[3rem] dark:text-foreground">
        {t("contact.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-muted-foreground">
        {t("contact.lead")}
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        {/* shop info */}
        <aside className="paper-card flex flex-col gap-1 rounded-2xl p-5 sm:p-6">
          <h2 className="kicker text-muted-foreground">{t("contact.info.title")}</h2>
          <ul className="mt-4 space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-brand">
                <MapPin className="size-4" />
              </span>
              <div>
                <p className="font-semibold">{t("contact.address")}</p>
                <p className="mt-0.5 text-muted-foreground">{siteConfig.addressLine}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-brand">
                <Phone className="size-4" />
              </span>
              <div>
                <p className="font-semibold">{t("contact.phone")}</p>
                <a
                  href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`}
                  dir="ltr"
                  className="mt-0.5 block text-muted-foreground hover:text-brand"
                >
                  {siteConfig.phone}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-brand">
                <MessageCircle className="size-4" />
              </span>
              <div>
                <p className="font-semibold">{t("contact.whatsapp")}</p>
                <a
                  href={`https://wa.me/${waNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  dir="ltr"
                  className="mt-0.5 block text-muted-foreground hover:text-brand"
                >
                  {siteConfig.whatsapp}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-brand">
                <Mail className="size-4" />
              </span>
              <div>
                <p className="font-semibold">{t("contact.email")}</p>
                <a
                  href={`mailto:${siteConfig.email}`}
                  dir="ltr"
                  className="mt-0.5 block break-all text-muted-foreground hover:text-brand"
                >
                  {siteConfig.email}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-brand">
                <Clock className="size-4" />
              </span>
              <div>
                <p className="font-semibold">{t("contact.hours")}</p>
                <p className="mt-0.5 text-muted-foreground">
                  {t("contact.days")} · <span dir="ltr">{siteConfig.hours}</span>
                </p>
              </div>
            </li>
          </ul>
        </aside>

        <ContactForm />
      </div>
    </section>
  );
}
