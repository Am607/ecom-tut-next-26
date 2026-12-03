import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import { PostCard } from "@/components/blog/PostCard";
import { ShareButtons } from "@/components/blog/ShareButtons";
import { Toc } from "@/components/blog/Toc";
import { ProductCard } from "@/components/product/ProductCard";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPost, getPosts, getRedirect, getSite, withPlaceholder } from "@/lib/api";
import { absoluteUrl } from "@/lib/config";
import { blogPostingLd, breadcrumbLd } from "@/lib/jsonld";
import { seoMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const first = await getPosts({ page: 1 });
  const slugs = first.results.map((p) => p.slug);
  for (let page = 2; page <= first.total_pages; page++) slugs.push(...(await getPosts({ page })).results.map((p) => p.slug));
  return withPlaceholder(slugs);
}

async function load(slug: string) {
  const post = await getPost(slug);
  if (post) return post;
  const moved = await getRedirect("post", slug);
  if (moved) permanentRedirect(`/blog/${moved}`);
  notFound();
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return seoMetadata(post.seo, {
    type: "article",
    generatedImage: !post.seo.has_custom_og_image,
    publishedTime: post.published_at,
    modifiedTime: post.updated_at,
    authors: post.author ? [post.author.name] : undefined,
    tags: post.tags.map((t) => t.name),
    section: post.category?.name,
  });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, site] = await Promise.all([load(slug), getSite()]);
  const crumbs = [
    { name: "Journal", path: "/blog" },
    ...(post.category ? [{ name: post.category.name, path: `/blog/category/${post.category.slug}` }] : []),
    { name: post.title, path: `/blog/${post.slug}` },
  ];
  const url = absoluteUrl(`/blog/${post.slug}`);

  return (
    <article className="pt-8">
      <JsonLd data={[blogPostingLd(post, site), breadcrumbLd(crumbs)]} />
      <div className="container-page"><Breadcrumbs items={crumbs} /></div>

      <header className="container-page mx-auto mt-10 max-w-4xl text-center">
        {post.category && <Link href={`/blog/category/${post.category.slug}`} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-700">{post.category.name}</Link>}
        <h1 className="mt-6 font-display text-4xl font-medium leading-[1.1] tracking-tight sm:text-6xl">{post.title}</h1>
        {post.excerpt && <p className="mx-auto mt-6 max-w-2xl text-xl leading-relaxed text-zinc-600">{post.excerpt}</p>}
        <div className="mt-8 flex items-center justify-center gap-3 text-sm text-zinc-500">
          {post.author && (
            <>
              <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 text-sm font-bold text-white">{post.author.name[0]}</span>
              <span className="font-medium text-zinc-900">{post.author.name}</span><span>·</span>
            </>
          )}
          <time dateTime={post.published_at}>{formatDate(post.published_at, { dateStyle: "long" })}</time>
          <span>·</span><span>{post.reading_time} min read</span>
        </div>
      </header>

      {post.cover_image && (
        <div className="container-page mt-12">
          <div className="relative aspect-[16/8] overflow-hidden rounded-[2rem] bg-zinc-100">
            <Image src={post.cover_image} alt={post.cover_alt || post.title} fill preload sizes="(min-width:1280px) 1216px, 100vw" className="object-cover" />
          </div>
        </div>
      )}

      <div className="container-page mt-14 grid gap-12 lg:grid-cols-[1fr_minmax(0,46rem)_1fr]">
        <aside className="hidden lg:block"><div className="sticky top-24"><Toc items={post.toc} /></div></aside>
        <div>
          <div className="lg:hidden"><Toc items={post.toc} /></div>
          <div
            className="prose prose-lg prose-zinc mt-8 max-w-none lg:mt-0 prose-headings:font-display prose-headings:font-medium prose-headings:tracking-tight prose-a:text-brand-600 prose-a:no-underline hover:prose-a:underline prose-blockquote:border-brand-500 prose-blockquote:not-italic prose-img:rounded-3xl"
            dangerouslySetInnerHTML={{ __html: post.body_html }}
          />
          {post.tags.length > 0 && (
            <ul className="mt-12 flex flex-wrap gap-2" aria-label="Tags">
              {post.tags.map((t) => <li key={t.id}><Link href={`/blog/tag/${t.slug}`} className="rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-200">#{t.name}</Link></li>)}
            </ul>
          )}
          <div className="mt-8 border-t border-zinc-200 pt-8"><ShareButtons url={url} title={post.title} /></div>
        </div>
      </div>

      {post.related_products.length > 0 && (
        <section className="container-page mt-24" aria-labelledby="shop-article">
          <div className="rounded-[2rem] bg-zinc-50 p-8 sm:p-12">
            <h2 id="shop-article" className="mb-8 font-display text-3xl font-medium tracking-tight">Shop this article</h2>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
              {post.related_products.map((p) => <ProductCard key={p.id} product={p} currency={site.currency} />)}
            </div>
          </div>
        </section>
      )}

      {post.related_posts.length > 0 && (
        <section className="container-page mt-24" aria-labelledby="more-reading">
          <h2 id="more-reading" className="mb-8 font-display text-3xl font-medium tracking-tight">Keep reading</h2>
          <div className="grid gap-10 md:grid-cols-3">{post.related_posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
        </section>
      )}
    </article>
  );
}
