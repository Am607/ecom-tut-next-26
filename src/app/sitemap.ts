import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";

import { getSitemapData } from "@/lib/api";
import { absoluteUrl } from "@/lib/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  const data = await getSitemapData();
  const latest = (rows: { updated_at: string }[]) =>
    rows.reduce((max, r) => (r.updated_at > max ? r.updated_at : max), "1970-01-01T00:00:00Z");

  return [
    { url: absoluteUrl("/"), lastModified: latest(data.products), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/products"), lastModified: latest(data.products), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/blog"), lastModified: latest(data.posts), changeFrequency: "weekly", priority: 0.7 },
    ...data.categories.map((c) => ({ url: absoluteUrl(`/category/${c.slug}`), lastModified: c.updated_at, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...data.products.map((p) => ({ url: absoluteUrl(`/products/${p.slug}`), lastModified: p.updated_at, changeFrequency: "weekly" as const, priority: 0.8, images: p.images })),
    ...data.brands.map((b) => ({ url: absoluteUrl(`/brand/${b.slug}`), lastModified: b.updated_at, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...data.posts.map((p) => ({ url: absoluteUrl(`/blog/${p.slug}`), lastModified: p.updated_at, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...data.blog_categories.map((c) => ({ url: absoluteUrl(`/blog/category/${c.slug}`), lastModified: c.updated_at, changeFrequency: "weekly" as const, priority: 0.4 })),
    ...data.pages.map((p) => ({ url: absoluteUrl(`/${p.slug}`), lastModified: p.updated_at, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
