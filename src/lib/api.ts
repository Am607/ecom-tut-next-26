import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { apiUrl } from "./config";
import type {
  BlogCategoryDetail,
  Brand,
  Category,
  CategoryDetail,
  Home,
  Page,
  Paginated,
  PostCard,
  PostDetail,
  ProductCard,
  ProductDetail,
  SiteSettings,
  SitemapData,
  Tag,
} from "./types";

/**
 * Public catalogue/content reads. Every function is cached with `use cache`
 * and tagged so Django can refresh it instantly via /api/revalidate.
 */

class ApiError extends Error {
  constructor(public status: number, url: string) {
    super(`Django API ${status} for ${url}`);
  }
}

async function get<T>(path: string): Promise<T | null> {
  const url = apiUrl(path);
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw new ApiError(res.status, url);
  return (await res.json()) as T;
}

function qs(params: Record<string, string | number | undefined | null>) {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") s.set(k, String(v));
  const str = s.toString();
  return str ? `?${str}` : "";
}

export async function getSite() {
  "use cache";
  cacheLife("hours");
  cacheTag("site", "pages");
  return (await get<SiteSettings>("site/"))!;
}

export async function getHome() {
  "use cache";
  cacheLife("hours");
  cacheTag("home", "products", "categories", "posts");
  return (await get<Home>("home/"))!;
}

export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  return (await get<Category[]>("categories/")) ?? [];
}

export async function getCategory(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("categories", `category:${slug}`);
  return get<CategoryDetail>(`categories/${encodeURIComponent(slug)}/`);
}

export async function getBrands() {
  "use cache";
  cacheLife("hours");
  cacheTag("brands");
  return (await get<Brand[]>("brands/")) ?? [];
}

export async function getBrand(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("brands", `brand:${slug}`);
  return get<Brand>(`brands/${encodeURIComponent(slug)}/`);
}

export type ProductQuery = {
  category?: string;
  brand?: string;
  q?: string;
  sort?: string;
  page?: number;
  min_price?: string;
  max_price?: string;
  on_sale?: string;
  in_stock?: string;
};

export async function getProducts(query: ProductQuery = {}) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  if (query.category) cacheTag(`category:${query.category}`);
  if (query.brand) cacheTag(`brand:${query.brand}`);
  const data = await get<Paginated<ProductCard>>(`products/${qs(query)}`);
  return data ?? { count: 0, total_pages: 0, page: 1, page_size: 12, next: null, previous: null, results: [] };
}

export async function getProductSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return (await get<string[]>("products/slugs/")) ?? [];
}

export async function getProduct(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("products", `product:${slug}`);
  return get<ProductDetail>(`products/${encodeURIComponent(slug)}/`);
}

export async function getPosts(query: { category?: string; tag?: string; page?: number; featured?: string } = {}) {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  const data = await get<Paginated<PostCard>>(`blog/posts/${qs(query)}`);
  return data ?? { count: 0, total_pages: 0, page: 1, page_size: 12, next: null, previous: null, results: [] };
}

export async function getPost(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", `post:${slug}`);
  return get<PostDetail>(`blog/posts/${encodeURIComponent(slug)}/`);
}

export async function getBlogCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  return (await get<BlogCategoryDetail[]>("blog/categories/")) ?? [];
}

export async function getBlogCategory(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", `blog-category:${slug}`);
  return get<BlogCategoryDetail>(`blog/categories/${encodeURIComponent(slug)}/`);
}

export async function getTags() {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  return (await get<Tag[]>("blog/tags/")) ?? [];
}

export async function getTag(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  return get<Tag>(`blog/tags/${encodeURIComponent(slug)}/`);
}

export async function getPage(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("pages", `page:${slug}`);
  return get<Page>(`pages/${encodeURIComponent(slug)}/`);
}

export async function getSitemapData() {
  "use cache";
  cacheLife("hours");
  cacheTag("sitemap");
  return (await get<SitemapData>("seo/sitemap/"))!;
}

export type RedirectType = "product" | "category" | "brand" | "post" | "page";

/** Look up a renamed slug so old URLs 308 to the new one. */
export async function getRedirect(type: RedirectType, slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("sitemap", `${type}:${slug}`);
  const data = await get<{ new_slug: string }>(`seo/redirects/${type}/${encodeURIComponent(slug)}/`);
  return data?.new_slug ?? null;
}

/** generateStaticParams must return at least one entry; this placeholder resolves to a 404. */
export const PLACEHOLDER_SLUG = "__none__";
export const withPlaceholder = (slugs: string[]) =>
  (slugs.length ? slugs : [PLACEHOLDER_SLUG]).map((slug) => ({ slug }));
