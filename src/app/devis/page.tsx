import type { Metadata } from "next";
import { DocPageView } from "@/components/content/DocPageView";
import { SITE_DOCS } from "@/content/site-docs";
import { getServerI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerI18n();
  const doc = SITE_DOCS.devis[lang];
  return { title: t("doc.devis"), description: doc.lead, alternates: { canonical: "/devis" } };
}

export default function QuotePage() {
  return <DocPageView slug="devis" />;
}
