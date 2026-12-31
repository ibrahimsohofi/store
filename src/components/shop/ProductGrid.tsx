import { ProductCard } from "@/components/shop/ProductCard";
import type { ProductCardData } from "@/lib/catalogue";
import { cn } from "@/lib/utils";

/** How many leading cards of a grid load eagerly (they are usually above the fold). */
const EAGER_CARDS = 4;

export function ProductGrid({
  products,
  className,
  eager = false,
}: {
  products: ProductCardData[];
  className?: string;
  /** Set on the first grid of a page so its leading photos are the LCP without lazy loading. */
  eager?: boolean;
}) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4", className)}>
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} priority={eager && index < EAGER_CARDS} />
      ))}
    </div>
  );
}
