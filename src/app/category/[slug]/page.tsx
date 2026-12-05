import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { Listing } from "@/components/product/Listing";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { getCategories, getCategory, getProducts, getRedirect, withPlaceholder } from "@/lib/api";
import { breadcrumbLd, collectionLd } from "@/lib/jsonld";
import { seoMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const cats = await getCategories();
  return withPlaceholder(cats.map((c) => c.slug));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  return category ? seoMetadata(category.seo) : {};
}

async function CategoryHeader({ slug }: { slug: string }) {
  const category = await getCategory(slug);
  if (!category) {
    const moved = await getRedirect("category", slug);
    if (moved) permanentRedirect(`/category/${moved}`);
    notFound();
  }
  const firstPage = await getProducts({ category: slug });
  return (
    <>
      <JsonLd data={[
        breadcrumbLd(category.breadcrumbs),
        collectionLd({ name: category.name, description: category.seo.description, path: category.seo.path, products: firstPage.results }),
      ]} />
      <Breadcrumbs items={category.breadcrumbs} />
      <header className="relative mb-10 mt-6 overflow-hidden rounded-[2rem] bg-zinc-950 text-white">
        {category.image && <Image src={category.image} alt="" fill sizes="100vw" preload className="object-cover opacity-40" />}
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/70 to-transparent" />
        <div className="relative max-w-2xl px-8 py-14 sm:px-12 sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">{category.product_count} products</p>
          <h1 className="mt-3 font-display text-5xl font-medium tracking-tight sm:text-6xl">{category.name}</h1>
          {category.description_html && <div className="prose prose-invert mt-4 text-lg text-zinc-300" dangerouslySetInnerHTML={{ __html: category.description_html }} />}
          {category.children.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {category.children.map((c) => <Link key={c.id} href={`/category/${c.slug}`} className="rounded-full bg-white/10 px-4 py-2 text-sm backdrop-blur hover:bg-white/20">{c.name}</Link>)}
            </div>
          )}
        </div>
      </header>
    </>
  );
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  return (
    <div className="container-page pt-8">
      <CategoryHeader slug={slug} />
      <Suspense fallback={<ProductGridSkeleton />}>
        <Listing searchParams={searchParams} basePath={`/category/${slug}`} fixed={{ category: slug }} />
      </Suspense>
    </div>
  );
}
