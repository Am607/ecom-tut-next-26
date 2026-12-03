import { SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { JsonLd } from "@/components/seo/JsonLd";
import { getCategories, getProducts, getSite, type ProductQuery } from "@/lib/api";
import { itemListLd } from "@/lib/jsonld";
import { cn, param, toPage } from "@/lib/utils";

import { Pagination } from "./Pagination";
import { ProductGrid } from "./ProductCard";
import { SortSelect } from "./SortSelect";

type SP = Record<string, string | string[] | undefined>;

const FILTER_KEYS = ["q", "sort", "min_price", "max_price", "on_sale", "in_stock", "category"] as const;

/**
 * Product grid driven by URL search params. Filtered / sorted / paginated variants get
 * `noindex,follow` so only the clean canonical listing is indexed (products stay discoverable via links + sitemap).
 */
export async function Listing({
  searchParams, basePath, fixed = {}, showCategoryFilter = false,
}: { searchParams: Promise<SP>; basePath: string; fixed?: ProductQuery; showCategoryFilter?: boolean }) {
  const sp = await searchParams;
  const page = toPage(sp.page);
  const current: Record<string, string | undefined> = {};
  for (const k of FILTER_KEYS) current[k] = param(sp[k]);

  const query: ProductQuery = {
    ...fixed,
    q: current.q, sort: current.sort, page,
    min_price: current.min_price, max_price: current.max_price,
    on_sale: current.on_sale, in_stock: current.in_stock,
    ...(showCategoryFilter && current.category ? { category: current.category } : {}),
  };
  const [data, site, categories] = await Promise.all([getProducts(query), getSite(), showCategoryFilter ? getCategories() : []]);
  const isVariant = page > 1 || FILTER_KEYS.some((k) => current[k]);

  const link = (patch: Record<string, string | undefined>) => {
    const s = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...current, ...patch })) if (v) s.set(k, v);
    const q = s.toString();
    return q ? `${basePath}?${q}` : basePath;
  };
  const active = FILTER_KEYS.filter((k) => k !== "sort" && current[k]);

  return (
    <>
      {isVariant && <meta name="robots" content="noindex, follow" />}
      <JsonLd data={{ "@context": "https://schema.org", ...itemListLd(data.results, (page - 1) * data.page_size) }} />
      <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-8 max-lg:hidden" aria-label="Filters">
          {showCategoryFilter && (
            <section>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">Category</h2>
              <ul className="space-y-1">
                <li><Link href={link({ category: undefined, page: undefined })} className={cn("block rounded-lg px-3 py-1.5 text-sm", !current.category ? "bg-zinc-100 font-semibold text-zinc-900" : "text-zinc-600 hover:bg-zinc-50")}>All products</Link></li>
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={link({ category: c.slug, page: undefined })} className={cn("flex justify-between rounded-lg px-3 py-1.5 text-sm", current.category === c.slug ? "bg-zinc-100 font-semibold text-zinc-900" : "text-zinc-600 hover:bg-zinc-50")}>
                      {c.name}<span className="text-zinc-400">{c.product_count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">Price</h2>
            <form action={basePath} className="space-y-3">
              {Object.entries(current).filter(([k, v]) => v && !["min_price", "max_price"].includes(k)).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
              <div className="flex items-center gap-2">
                <input name="min_price" type="number" min={0} placeholder="Min" defaultValue={current.min_price} aria-label="Minimum price" className="w-full rounded-xl border-0 px-3 py-2 text-sm ring-1 ring-zinc-200 focus:ring-2 focus:ring-brand-500" />
                <span className="text-zinc-400">–</span>
                <input name="max_price" type="number" min={0} placeholder="Max" defaultValue={current.max_price} aria-label="Maximum price" className="w-full rounded-xl border-0 px-3 py-2 text-sm ring-1 ring-zinc-200 focus:ring-2 focus:ring-brand-500" />
              </div>
              <button className="w-full rounded-full bg-zinc-900 py-2 text-sm font-semibold text-white hover:bg-zinc-800">Apply</button>
            </form>
          </section>
          <section>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">Availability</h2>
            <div className="flex flex-col gap-2">
              {[["on_sale", "On sale"], ["in_stock", "In stock only"]].map(([k, label]) => (
                <Link key={k} href={link({ [k]: current[k] ? undefined : "1", page: undefined })} className="flex items-center gap-2.5 text-sm text-zinc-700">
                  <span className={cn("grid size-5 place-items-center rounded-md ring-1", current[k] ? "bg-zinc-900 ring-zinc-900 text-white" : "ring-zinc-300")}>
                    {current[k] && <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth={2}><path d="M2.5 6.5l2.5 2.5 4.5-6" /></svg>}
                  </span>
                  {label}
                </Link>
              ))}
            </div>
          </section>
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-zinc-500"><span className="font-semibold text-zinc-900">{data.count}</span> product{data.count === 1 ? "" : "s"}{current.q && <> for “{current.q}”</>}</p>
            <div className="flex items-center gap-2">
              <details className="relative lg:hidden">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full py-2 pl-4 pr-4 text-sm font-medium ring-1 ring-zinc-200"><SlidersHorizontal className="size-4" /> Filters</summary>
                <div className="absolute right-0 z-20 mt-2 w-64 space-y-2 rounded-2xl bg-white p-4 shadow-xl ring-1 ring-zinc-200">
                  {showCategoryFilter && categories.map((c) => <Link key={c.id} href={link({ category: c.slug, page: undefined })} className="block text-sm text-zinc-700">{c.name}</Link>)}
                  <Link href={link({ on_sale: current.on_sale ? undefined : "1", page: undefined })} className="block text-sm text-zinc-700">{current.on_sale ? "✓ " : ""}On sale</Link>
                  <Link href={link({ in_stock: current.in_stock ? undefined : "1", page: undefined })} className="block text-sm text-zinc-700">{current.in_stock ? "✓ " : ""}In stock only</Link>
                </div>
              </details>
              <Suspense fallback={<div className="h-10 w-44 rounded-full ring-1 ring-zinc-200" />}><SortSelect /></Suspense>
            </div>
          </div>
          {active.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
              {active.map((k) => (
                <Link key={k} href={link({ [k]: undefined, page: undefined })} className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-200">
                  {k === "q" ? `“${current.q}”` : k === "min_price" ? `From $${current.min_price}` : k === "max_price" ? `Up to $${current.max_price}` : k === "category" ? categories.find((c) => c.slug === current.category)?.name ?? current.category : k === "on_sale" ? "On sale" : "In stock"}
                  <X className="size-3" />
                </Link>
              ))}
              <Link href={basePath} className="px-2 py-1.5 text-xs font-medium text-zinc-500 underline-offset-2 hover:underline">Clear all</Link>
            </div>
          )}
          {data.results.length ? (
            <ProductGrid products={data.results} currency={site.currency} preloadFirst={4} />
          ) : (
            <div className="rounded-3xl bg-zinc-50 px-6 py-20 text-center">
              <p className="font-display text-2xl">Nothing matched</p>
              <p className="mt-2 text-sm text-zinc-500">Try removing a filter or searching for something else.</p>
              <Link href={basePath} className="mt-6 inline-block text-sm font-semibold text-brand-600">Reset filters →</Link>
            </div>
          )}
          <Pagination page={data.page} totalPages={data.total_pages} basePath={basePath} params={current} />
        </div>
      </div>
    </>
  );
}
