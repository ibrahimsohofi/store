import type { MetadataRoute } from "next";
import { getCategories, getSitemapProducts } from "@/lib/catalogue";
import { categoryVisual } from "@/lib/categories";
import { absoluteUrl } from "@/lib/seo";

// Built from the live catalogue on every request (the DB is only reachable at runtime).
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [categories, products] = await Promise.all([getCategories(), getSitemapProducts()]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/catalogue"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/a-propos"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/suivi"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/faq"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/livraison"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/cgv"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    {
      url: absoluteUrl("/confidentialite"),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    { url: absoluteUrl("/devis"), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const rayonRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${absoluteUrl("/catalogue")}?category=${categoryVisual(category.id, category.name).slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: absoluteUrl(`/produit/${product.id}`),
    lastModified: new Date(product.updated_at),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...rayonRoutes, ...productRoutes];
}
