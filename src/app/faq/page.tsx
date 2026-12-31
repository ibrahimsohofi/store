import { HelpCircle, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { FAQ_ITEMS } from "@/content/site-docs";
import { getServerI18n } from "@/lib/i18n/server";
import { siteConfig } from "@/lib/site-config";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t("faq.title"),
    description: t("faq.lead"),
    alternates: { canonical: "/faq" },
  };
}

const INFO_LINKS = [
  { href: "/livraison", key: "footer.delivery" },
  { href: "/cgv", key: "footer.cgv" },
  { href: "/confidentialite", key: "footer.privacy" },
  { href: "/devis", key: "doc.devis" },
] as const;

export default async function FaqPage() {
  const { t, lang } = await getServerI18n();
  const items = FAQ_ITEMS[lang];
  const waNumber = siteConfig.whatsapp.replace(/[^\d]/g, "");

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <div className="container-shop pt-8 pb-12 md:pt-10">
      <JsonLd data={faqJsonLd} />

      <header className="max-w-2xl">
        <p className="kicker flex items-center gap-2 text-brand">
          <HelpCircle className="size-4" />
          {t("doc.kicker")}
        </p>
        <h1 className="mt-3 font-display text-[2.25rem] leading-[1.02] tracking-[-0.01em] text-navy sm:text-[2.85rem] dark:text-foreground">
          {t("faq.title")}
        </h1>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">{t("faq.lead")}</p>
      </header>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_17rem] lg:items-start">
        <section className="paper-card rounded-3xl px-5 py-2 sm:px-7 sm:py-3">
          <Accordion type="single" collapsible className="w-full">
            {items.map((item, index) => (
              <AccordionItem key={item.question} value={`faq-${index}`} className="border-border">
                <AccordionTrigger className="py-4 text-start font-display text-[1.15rem] leading-snug text-navy hover:no-underline sm:text-[1.25rem] dark:text-foreground">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="pb-5">
                  <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">
                    {item.answer}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="paper-card rounded-2xl p-5">
            <p className="font-display text-[1.3rem] leading-tight text-navy dark:text-foreground">
              {t("faq.cta")}
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Button asChild variant="brand">
                <Link href="/contact">
                  <MessageCircle />
                  {t("faq.contact")}
                </Link>
              </Button>
              <Button asChild variant="outline">
                <a href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`}>
                  <Phone />
                  {t("account.reset.call")}
                </a>
              </Button>
              <Button asChild variant="ghost">
                <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noreferrer">
                  {t("contact.whatsapp")}
                </a>
              </Button>
            </div>
          </div>

          <nav aria-label={t("doc.more")} className="paper-card rounded-2xl p-5">
            <p className="kicker text-muted-foreground">{t("doc.more")}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {INFO_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block rounded-lg px-2.5 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
}
