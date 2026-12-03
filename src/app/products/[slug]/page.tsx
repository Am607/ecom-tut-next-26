import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import { ProductRail } from "@/components/home/ProductRail";
import { AddToCart } from "@/components/product/AddToCart";
import { Gallery } from "@/components/product/Gallery";
import { PriceTag } from "@/components/product/PriceTag";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getProduct, getProductSlugs, getRedirect, getSite, withPlaceholder } from "@/lib/api";
import { breadcrumbLd, productLd } from "@/lib/jsonld";
import { seoMetadata } from "@/lib/seo";
import { formatPrice } from "@/lib/utils";

export const ensureStatic = "navigation";

export async function generateStaticParams() {
  return withPlaceholder(await getProductSlugs());
}

async function load(slug: string) {
  const product = await getProduct(slug);
  if (product) return product;
  const moved = await getRedirect("product", slug);
  if (moved) permanentRedirect(`/products/${moved}`);
  notFound();
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  return seoMetadata(product.seo, {
    generatedImage: !product.seo.has_custom_og_image,
    other: {
      "product:price:amount": product.final_price,
      "product:price:currency": product.currency,
      "product:availability": product.in_stock ? "in stock" : "out of stock",
      ...(product.brand ? { "product:brand": product.brand.name } : {}),
    },
  });
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const [product, site] = await Promise.all([load(slug), getSite()]);
  const crumbs = product.breadcrumbs;

  return (
    <div className="container-page pt-8">
      <JsonLd data={[productLd(product), breadcrumbLd(crumbs)]} />
      <Breadcrumbs items={crumbs} />

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Gallery images={product.images} name={product.name} />

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {product.brand && <Link href={`/brand/${product.brand.slug}`} className="font-semibold uppercase tracking-wider text-brand-600 hover:text-brand-700">{product.brand.name}</Link>}
            {product.on_sale && <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-600">Save {product.discount_percent}%</span>}
          </div>
          <h1 className="mt-3 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl">{product.name}</h1>
          {product.short_description && <p className="mt-4 text-lg leading-relaxed text-zinc-600">{product.short_description}</p>}

          <PriceTag price={product.price} finalPrice={product.final_price} onSale={product.on_sale} currency={product.currency} size="lg" className="mt-6" />
          <p className="mt-1 text-sm text-zinc-500">Tax included. {Number(product.final_price) >= Number(site.free_shipping_threshold) ? "Ships free." : `Free shipping over ${formatPrice(site.free_shipping_threshold, site.currency)}.`}</p>

          <div className="mt-8">
            <AddToCart productId={product.id} name={product.name} stock={product.stock} />
          </div>

          <ul className="mt-8 grid gap-3 rounded-3xl bg-zinc-50 p-5 text-sm sm:grid-cols-3">
            <li className="flex items-center gap-2.5"><Truck className="size-5 text-brand-600" />Ships in 1 day</li>
            <li className="flex items-center gap-2.5"><RotateCcw className="size-5 text-brand-600" />30-day returns</li>
            <li className="flex items-center gap-2.5"><ShieldCheck className="size-5 text-brand-600" />2-year warranty</li>
          </ul>

          <dl className="mt-8 divide-y divide-zinc-100 border-y border-zinc-100 text-sm">
            <div className="flex justify-between py-3"><dt className="text-zinc-500">SKU</dt><dd className="font-medium">{product.sku}</dd></div>
            <div className="flex justify-between py-3"><dt className="text-zinc-500">Category</dt><dd><Link href={`/category/${product.category.slug}`} className="font-medium hover:text-brand-600">{product.category.name}</Link></dd></div>
            <div className="flex justify-between py-3"><dt className="text-zinc-500">Availability</dt><dd className={product.in_stock ? "font-medium text-emerald-700" : "font-medium text-rose-600"}>{product.in_stock ? "In stock" : "Out of stock"}</dd></div>
          </dl>
        </div>
      </div>

      {product.description_html && (
        <section className="mx-auto mt-20 max-w-3xl" aria-labelledby="details">
          <h2 id="details" className="font-display text-3xl font-medium tracking-tight">Product details</h2>
          <div className="prose prose-zinc mt-6 max-w-none prose-headings:font-semibold prose-a:text-brand-600" dangerouslySetInnerHTML={{ __html: product.description_html }} />
        </section>
      )}

      {product.related.length > 0 && (
        <section className="mt-24" aria-labelledby="related">
          <h2 id="related" className="mb-8 font-display text-3xl font-medium tracking-tight">You may also like</h2>
          <ProductRail products={product.related.slice(0, 4)} currency={product.currency} />
        </section>
      )}
    </div>
  );
}
