import type { Metadata } from "next";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { Listing } from "@/components/product/Listing";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { getBrand, getBrands, getRedirect, getSite, withPlaceholder } from "@/lib/api";
import { absoluteUrl } from "@/lib/config";
import { breadcrumbLd } from "@/lib/jsonld";

export async function generateStaticParams() {
  return withPlaceholder((await getBrands()).map((b) => b.slug));
}

export async function generateMetadata({ params }: PageProps<"/brand/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [brand, site] = await Promise.all([getBrand(slug), getSite()]);
  if (!brand) return {};
  const description = `Shop ${brand.name} at ${site.site_name}. Free shipping over $${site.free_shipping_threshold} and 30-day returns.`;
  const url = absoluteUrl(`/brand/${brand.slug}`);
  return {
    title: `${brand.name} products`,
    description,
    alternates: { canonical: url },
    openGraph: { siteName: site.site_name, url, title: `${brand.name} | ${site.site_name}`, description, images: brand.logo ? [brand.logo] : undefined },
  };
}

export default async function BrandPage({ params, searchParams }: PageProps<"/brand/[slug]">) {
  const { slug } = await params;
  const brand = await getBrand(slug);
  if (!brand) {
    const moved = await getRedirect("brand", slug);
    if (moved) permanentRedirect(`/brand/${moved}`);
    notFound();
  }
  const crumbs = [{ name: "Brands", path: "/products" }, { name: brand.name, path: `/brand/${brand.slug}` }];
  return (
    <div className="container-page pt-8">
      <JsonLd data={breadcrumbLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <header className="mb-10 mt-6 flex items-center gap-6">
        {brand.logo && <Image src={brand.logo} alt={`${brand.name} logo`} width={88} height={88} className="rounded-3xl ring-1 ring-zinc-200" />}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Brand</p>
          <h1 className="font-display text-5xl font-medium tracking-tight">{brand.name}</h1>
        </div>
      </header>
      <Suspense fallback={<ProductGridSkeleton />}>
        <Listing searchParams={searchParams} basePath={`/brand/${brand.slug}`} fixed={{ brand: brand.slug }} />
      </Suspense>
    </div>
  );
}
