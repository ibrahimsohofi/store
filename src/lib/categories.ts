import {
  Bolt,
  Boxes,
  Droplets,
  FlaskConical,
  Hammer,
  PaintRoller,
  ShowerHead,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type CategoryVisual = {
  slug: string;
  icon: LucideIcon;
  color: string;
};

/**
 * Visual identity of the 8 rayons of the shop, keyed by the `categories.id` of the
 * products_manager catalogue (stable ids). Falls back to a neutral look for any new rayon.
 */
const VISUALS: Record<number, CategoryVisual> = {
  1: { slug: "droguerie", icon: FlaskConical, color: "#0f766e" },
  2: { slug: "sanitaire", icon: ShowerHead, color: "#2563eb" },
  3: { slug: "peinture", icon: PaintRoller, color: "#ea580c" },
  4: { slug: "quincaillerie", icon: Wrench, color: "#c2740c" },
  5: { slug: "outillage", icon: Hammer, color: "#c62c2c" },
  6: { slug: "electricite", icon: Zap, color: "#b8860b" },
  7: { slug: "visserie-boulonnerie", icon: Bolt, color: "#475569" },
  8: { slug: "autres", icon: Boxes, color: "#64748b" },
};

const FALLBACK_COLORS = ["#0f766e", "#2563eb", "#ea580c", "#c2740c", "#c62c2c", "#b8860b"];

export function categorySlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function categoryVisual(id: number, name: string): CategoryVisual {
  const known = VISUALS[id];
  if (known) return known;
  return {
    slug: categorySlug(name) || `rayon-${id}`,
    icon: Droplets,
    color: FALLBACK_COLORS[id % FALLBACK_COLORS.length],
  };
}

export function categoryBySlug<T extends { id: number; name: string }>(
  slug: string,
  categories: T[],
): T | null {
  return categories.find((c) => categoryVisual(c.id, c.name).slug === slug) ?? null;
}

export const POPULAR_SEARCHES = [
  "ampoule",
  "peinture",
  "robinet",
  "marteau",
  "cable",
  "disjoncteur",
] as const;
