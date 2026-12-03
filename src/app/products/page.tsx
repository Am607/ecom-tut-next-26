import type { Metadata } from "next";
import { Suspense } from "react";

import { Listing } from "@/components/product/Listing";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { getSite } from "@/lib/api";
import { absoluteUrl } from "@/lib/config";
import { breadcrumbLd } from "@/lib/jsonld";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const description = `Shop the full ${site.site_name} collection — curated electronics, travel gear and home essentials with free shipping over $${site.free_shipping_threshold}.`;
  return {
    title: "Shop all products",
    description,
    alternates: { canonical: absoluteUrl("/products") },
    openGraph: { siteName: site.site_name, url: absoluteUrl("/products"), title: `Shop all products | ${site.site_name}`, description },
  };
}

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  const crumbs = [{ name: "Products", path: "/products" }];
  return (
    <div className="container-page pt-8">
      <JsonLd data={breadcrumbLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <header className="mb-10 mt-6 max-w-2xl">
        <h1 className="font-display text-5xl font-medium tracking-tight">Shop all</h1>
        <p className="mt-3 text-lg text-zinc-600">Everything we stock, thoughtfully chosen and tested by our team.</p>
      </header>
      <Suspense fallback={<ProductGridSkeleton />}>
        <Listing searchParams={searchParams} basePath="/products" showCategoryFilter />
      </Suspense>
    </div>
  );
}
