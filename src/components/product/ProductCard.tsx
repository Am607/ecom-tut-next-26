import Image from "next/image";
import Link from "next/link";

import type { ProductCard as Product } from "@/lib/types";

import { PriceTag } from "./PriceTag";
import { QuickAdd } from "./QuickAdd";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product, currency, preload }: { product: Product; currency?: string; preload?: boolean }) {
  const href = `/products/${product.slug}`;
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-zinc-100">
        {product.image ? (
          <Image
            src={product.image.url}
            alt={product.image.alt}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            preload={preload}
            className="object-cover transition duration-700 ease-out group-hover:scale-105"
          />
        ) : null}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.on_sale && <span className="rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white">−{product.discount_percent}%</span>}
          {!product.in_stock && <span className="rounded-full bg-zinc-900/80 px-2.5 py-1 text-[11px] font-semibold text-white">Sold out</span>}
        </div>
        <WishlistButton productId={product.id} name={product.name} className="absolute right-3 top-3 z-10 size-9 rounded-full bg-white/90 shadow-sm backdrop-blur hover:scale-110" />
        <div className="absolute inset-x-3 bottom-3 z-10 translate-y-3 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden">
          <QuickAdd productId={product.id} name={product.name} disabled={!product.in_stock} />
        </div>
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-1">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">{product.brand?.name ?? product.category.name}</p>
        <h3 className="line-clamp-2 text-[15px] font-medium leading-snug text-zinc-900">
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">{product.name}</Link>
        </h3>
        <PriceTag price={product.price} finalPrice={product.final_price} onSale={product.on_sale} currency={currency} className="mt-1" />
      </div>
    </article>
  );
}

export function ProductGrid({ products, currency, preloadFirst = 0 }: { products: Product[]; currency?: string; preloadFirst?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => <ProductCard key={p.id} product={p} currency={currency} preload={i < preloadFirst} />)}
    </div>
  );
}
