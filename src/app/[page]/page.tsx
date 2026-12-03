import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPage, getRedirect, getSite, withPlaceholder } from "@/lib/api";
import { absoluteUrl } from "@/lib/config";
import { breadcrumbLd } from "@/lib/jsonld";
import { seoMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const site = await getSite();
  return withPlaceholder(site.footer_pages.map((p) => p.slug)).map(({ slug }) => ({ page: slug }));
}

export async function generateMetadata({ params }: PageProps<"/[page]">): Promise<Metadata> {
  const page = await getPage((await params).page);
  return page ? seoMetadata(page.seo) : {};
}

export default async function StaticPage({ params }: PageProps<"/[page]">) {
  const { page: slug } = await params;
  const page = await getPage(slug);
  if (!page) {
    const moved = await getRedirect("page", slug);
    if (moved) permanentRedirect(`/${moved}`);
    notFound();
  }
  const crumbs = [{ name: page.title, path: `/${page.slug}` }];
  return (
    <div className="container-page pt-8">
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "WebPage", name: page.title, url: absoluteUrl(`/${page.slug}`), dateModified: page.updated_at },
        breadcrumbLd(crumbs),
      ]} />
      <Breadcrumbs items={crumbs} />
      <article className="mx-auto mt-10 max-w-3xl">
        <h1 className="font-display text-5xl font-medium tracking-tight">{page.title}</h1>
        <p className="mt-3 text-sm text-zinc-500">Last updated {formatDate(page.updated_at, { dateStyle: "long" })}</p>
        <div className="prose prose-lg prose-zinc mt-10 max-w-none prose-headings:font-display prose-headings:font-medium prose-a:text-brand-600" dangerouslySetInnerHTML={{ __html: page.body_html }} />
      </article>
    </div>
  );
}
