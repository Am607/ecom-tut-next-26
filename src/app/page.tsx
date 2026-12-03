import { RotateCcw, ShieldCheck, Sparkles, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PostCard } from "@/components/blog/PostCard";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { ProductRail } from "@/components/home/ProductRail";
import { Section } from "@/components/home/Section";
import { getHome, getSite } from "@/lib/api";
import { absoluteUrl } from "@/lib/config";
import { formatPrice } from "@/lib/utils";

export const ensureStatic = "navigation";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const title = `${site.site_name} — ${site.tagline}`;
  return {
    title: { absolute: title },
    description: site.default_meta_description,
    alternates: { canonical: absoluteUrl("/") },
    openGraph: { type: "website", siteName: site.site_name, url: absoluteUrl("/"), title, description: site.default_meta_description },
  };
}

export default async function HomePage() {
  const [home, site] = await Promise.all([getHome(), getSite()]);
  const values = [
    { Icon: Truck, title: "Free shipping", text: `On orders over ${formatPrice(site.free_shipping_threshold, site.currency)}` },
    { Icon: RotateCcw, title: "30-day returns", text: "No questions asked" },
    { Icon: ShieldCheck, title: "2-year warranty", text: "On every product" },
    { Icon: Sparkles, title: "Curated quality", text: "Tested by our team" },
  ];

  return (
    <>
      <div className="container-page pt-6">
        {home.banners.length ? (
          <HeroCarousel banners={home.banners} />
        ) : (
          <h1 className="py-16 font-display text-5xl">{site.site_name}</h1>
        )}
      </div>

      <section aria-label="Why shop with us" className="container-page mt-10">
        <ul className="grid grid-cols-2 gap-4 rounded-3xl border border-zinc-200 p-6 lg:grid-cols-4">
          {values.map(({ Icon, title, text }) => (
            <li key={title} className="flex items-center gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon className="size-5" /></span>
              <div><p className="text-sm font-semibold">{title}</p><p className="text-xs text-zinc-500">{text}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <Section eyebrow="Explore" title="Shop by category" href="/products" linkLabel="All products">
        <CategoryTiles categories={home.categories} />
      </Section>

      {home.featured.length > 0 && (
        <Section eyebrow="Editor’s picks" title="Featured products" href="/products?sort=featured">
          <ProductRail products={home.featured.slice(0, 8)} currency={site.currency} />
        </Section>
      )}

      {home.on_sale.length > 0 && (
        <section className="container-page mt-24">
          <div className="relative overflow-hidden rounded-[2rem] bg-zinc-950 px-6 py-14 text-white sm:px-12">
            <div className="absolute -right-20 -top-20 size-80 rounded-full bg-brand-600/40 blur-3xl" />
            <div className="absolute -bottom-24 left-10 size-80 rounded-full bg-fuchsia-600/30 blur-3xl" />
            <div className="relative mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">Limited time</p>
                <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">On sale now</h2>
              </div>
              <Link href="/products?on_sale=1" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100">Shop the sale</Link>
            </div>
            <div className="relative [&_h3]:text-white [&_p]:text-zinc-400 [&_.text-zinc-900]:text-white">
              <ProductRail products={home.on_sale.slice(0, 4)} currency={site.currency} />
            </div>
          </div>
        </section>
      )}

      <Section eyebrow="Just landed" title="New arrivals" href="/products">
        <ProductRail products={home.new_arrivals.slice(0, 8)} currency={site.currency} />
      </Section>

      {home.brands.length > 0 && (
        <section className="container-page mt-24" aria-label="Brands">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Brands we love</p>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {home.brands.map((b) => (
              <li key={b.id}><Link href={`/brand/${b.slug}`} className="block rounded-full px-6 py-3 font-display text-xl text-zinc-400 ring-1 ring-zinc-200 transition hover:text-zinc-900 hover:ring-zinc-400">{b.name}</Link></li>
            ))}
          </ul>
        </section>
      )}

      {home.latest_posts.length > 0 && (
        <Section eyebrow="The Journal" title="Guides & stories" href="/blog" linkLabel="Read the journal">
          <div className="grid gap-10 md:grid-cols-3">
            {home.latest_posts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        </Section>
      )}
    </>
  );
}
