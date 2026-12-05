import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PostList } from "@/components/blog/PostList";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Skeleton } from "@/components/ui/Skeleton";
import { getTag, getTags, withPlaceholder } from "@/lib/api";
import { absoluteUrl } from "@/lib/config";

export async function generateStaticParams() {
  return withPlaceholder((await getTags()).map((t) => t.slug));
}

// Tag archives are thin/duplicate content: keep them out of the index but let crawlers follow links.
export async function generateMetadata({ params }: PageProps<"/blog/tag/[slug]">): Promise<Metadata> {
  const tag = await getTag((await params).slug);
  if (!tag) return {};
  return {
    title: `Articles tagged “${tag.name}”`,
    robots: { index: false, follow: true },
    alternates: { canonical: absoluteUrl(`/blog/tag/${tag.slug}`) },
  };
}

export default async function TagPage({ params, searchParams }: PageProps<"/blog/tag/[slug]">) {
  const tag = await getTag((await params).slug);
  if (!tag) notFound();
  return (
    <div className="container-page pt-8">
      <Breadcrumbs items={[{ name: "Journal", path: "/blog" }, { name: `#${tag.name}`, path: `/blog/tag/${tag.slug}` }]} />
      <h1 className="mb-12 mt-6 font-display text-5xl font-medium tracking-tight">#{tag.name}</h1>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <PostList searchParams={searchParams} basePath={`/blog/tag/${tag.slug}`} tag={tag.slug} />
      </Suspense>
    </div>
  );
}
