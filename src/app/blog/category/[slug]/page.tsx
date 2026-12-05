import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { BlogNav } from "@/components/blog/BlogNav";
import { PostList } from "@/components/blog/PostList";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Skeleton } from "@/components/ui/Skeleton";
import { getBlogCategories, getBlogCategory, withPlaceholder } from "@/lib/api";
import { breadcrumbLd } from "@/lib/jsonld";
import { seoMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  return withPlaceholder((await getBlogCategories()).map((c) => c.slug));
}

export async function generateMetadata({ params }: PageProps<"/blog/category/[slug]">): Promise<Metadata> {
  const cat = await getBlogCategory((await params).slug);
  return cat ? seoMetadata(cat.seo) : {};
}

export default async function BlogCategoryPage({ params, searchParams }: PageProps<"/blog/category/[slug]">) {
  const { slug } = await params;
  const cat = await getBlogCategory(slug);
  if (!cat) notFound();
  const crumbs = [{ name: "Journal", path: "/blog" }, { name: cat.name, path: `/blog/category/${cat.slug}` }];
  return (
    <div className="container-page pt-8">
      <JsonLd data={breadcrumbLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <header className="mb-10 mt-6 max-w-2xl">
        <h1 className="font-display text-5xl font-medium tracking-tight">{cat.name}</h1>
        {cat.description && <p className="mt-4 text-lg text-zinc-600">{cat.description}</p>}
      </header>
      <BlogNav active={cat.slug} />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <PostList searchParams={searchParams} basePath={`/blog/category/${cat.slug}`} category={cat.slug} />
      </Suspense>
    </div>
  );
}
