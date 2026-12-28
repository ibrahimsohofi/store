import type { Category } from "@/lib/catalogue";
import { categoryVisual } from "@/lib/categories";

/** Serializable summary of a rayon for client components (header, menus, filters). */
export type RayonLink = {
  id: number;
  name: string;
  name_fr: string | null;
  name_ar: string | null;
  slug: string;
  color: string;
  count: number;
  inStock: number;
};

export function toRayonLinks(categories: Category[]): RayonLink[] {
  return categories.map((category) => {
    const visual = categoryVisual(category.id, category.name);
    return {
      id: category.id,
      name: category.name,
      name_fr: category.name_fr,
      name_ar: category.name_ar,
      slug: visual.slug,
      color: visual.color,
      count: category.product_count,
      inStock: category.in_stock_count,
    };
  });
}
