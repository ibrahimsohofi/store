import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

// Built at request time so the host/sitemap URL follow NEXT_PUBLIC_SITE_URL of the deployment.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Private & transactional pages: order inbox, cart, checkout, order numbers, accounts, APIs.
        disallow: [
          "/admin",
          "/api/",
          "/panier",
          "/commande",
          "/suivi",
          "/compte",
          "/connexion",
          "/inscription",
          "/mot-de-passe-oublie",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}
