import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { localized } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import type { RayonLink } from "@/lib/nav";
import { siteConfig } from "@/lib/site-config";

const waNumber = siteConfig.whatsapp.replace(/[^\d]/g, "");

export async function Footer({ rayons }: { rayons: RayonLink[] }) {
  const { t, lang } = await getServerI18n();
  const year = new Date().getFullYear();

  const helpLinks = [
    { href: "/catalogue", label: t("footer.catalogue") },
    { href: "/suivi", label: t("footer.tracking") },
    { href: "/compte", label: t("footer.account") },
    { href: "/faq", label: t("footer.faq") },
    { href: "/a-propos", label: t("footer.aboutLink") },
    { href: "/contact", label: t("footer.contactLink") },
  ];

  const legalLinks = [
    { href: "/livraison", label: t("footer.delivery") },
    { href: "/cgv", label: t("footer.cgv") },
    { href: "/confidentialite", label: t("footer.privacy") },
    { href: "/devis", label: t("doc.devis") },
  ];

  return (
    <footer className="pegboard-dark mt-20 text-white/75">
      <div className="container-shop grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_0.9fr_1.3fr]">
        <div>
          <Logo onDark tagline={t("brand.tagline")} />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">{t("footer.about")}</p>
        </div>

        <div>
          <p className="kicker text-brand">{t("footer.rayons")}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {rayons.map((rayon) => (
              <li key={rayon.id}>
                <Link
                  href={`/catalogue?category=${rayon.slug}`}
                  className="transition-colors hover:text-white"
                >
                  {localized(rayon.name, rayon.name_fr, rayon.name_ar, lang)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="kicker text-brand">{t("footer.help")}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {helpLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/admin" className="transition-colors hover:text-white/90">
                {t("footer.admin")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="kicker text-brand">{t("footer.contact")}</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
              <span className="text-white/75">{siteConfig.addressLine}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-brand" />
              <a href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`} dir="ltr" className="hover:text-white">
                {siteConfig.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MessageCircle className="size-4 shrink-0 text-brand" />
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noreferrer"
                dir="ltr"
                className="hover:text-white"
              >
                {t("contact.whatsapp")}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 shrink-0 text-brand" />
              <a href={`mailto:${siteConfig.email}`} dir="ltr" className="hover:text-white">
                {siteConfig.email}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="size-4 shrink-0 text-brand" />
              <span>
                {t("contact.days")} · <span dir="ltr">{siteConfig.hours}</span>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-shop flex flex-col gap-3 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {t("footer.rights")}
          </p>
          <nav aria-label={t("doc.kicker")} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="whitespace-nowrap transition-colors hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <Link href="/credits-photos" className="whitespace-nowrap transition-colors hover:text-white">
              {t("footer.credits")}
            </Link>
          </nav>
          <p className="flex items-center gap-2">
            <span>{t("footer.madeIn")}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
