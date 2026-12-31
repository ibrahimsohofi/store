import type { Metadata } from "next";
import { DocPageView } from "@/components/content/DocPageView";
import { SITE_DOCS } from "@/content/site-docs";
import { getServerI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getServerI18n();
  const doc = SITE_DOCS.livraison[lang];
  return { title: doc.kicker, description: doc.lead, alternates: { canonical: "/livraison" } };
}

export default function DeliveryPage() {
  return <DocPageView slug="livraison" />;
}
