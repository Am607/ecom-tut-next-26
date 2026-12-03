import { ProductCard } from "@/components/product/ProductCard";
import type { ProductCard as Product } from "@/lib/types";

/** Horizontally scrollable on mobile, grid on desktop. */
export function ProductRail({ products, currency }: { products: Product[]; currency: string }) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0">
      {products.map((p) => (
        <div key={p.id} className="w-[70%] shrink-0 snap-start sm:w-[40%] lg:w-auto">
          <ProductCard product={p} currency={currency} />
        </div>
      ))}
    </div>
  );
}
