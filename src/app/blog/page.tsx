import type { Metadata } from "next";
import { Suspense } from "react";

import { BlogNav } from "@/components/blog/BlogNav";
import { PostList } from "@/components/blog/PostList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Skeleton } from "@/components/ui/Skeleton";
import { getSite } from "@/lib/api";
import { absoluteUrl } from "@/lib/config";
import { breadcrumbLd } from "@/lib/jsonld";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const description = `Buying guides, how-tos and stories from the ${site.site_name} team.`;
  return {
    title: "The Journal — guides & stories",
    description,
    alternates: { canonical: absoluteUrl("/blog"), types: { "application/rss+xml": absoluteUrl("/blog/rss.xml") } },
    openGraph: { siteName: site.site_name, url: absoluteUrl("/blog"), title: `The Journal | ${site.site_name}`, description },
  };
}

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  const site = await getSite();
  return (
    <div className="container-page pt-12">
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "Blog", name: `${site.site_name} Journal`, url: absoluteUrl("/blog") },
        breadcrumbLd([{ name: "Journal", path: "/blog" }]),
      ]} />
      <header className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">The Journal</p>
        <h1 className="mt-3 font-display text-5xl font-medium tracking-tight sm:text-6xl">Guides &amp; stories</h1>
        <p className="mt-4 text-lg text-zinc-600">Honest buying advice, setup ideas and the stories behind the products we love.</p>
      </header>
      <BlogNav />
      <Suspense fallback={<Skeleton className="aspect-[16/7] w-full rounded-3xl" />}>
        <PostList searchParams={searchParams} basePath="/blog" showFeatured />
      </Suspense>
    </div>
  );
}
