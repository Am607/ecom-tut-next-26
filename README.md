# Lumen Store — Next.js storefront

SEO-first storefront for the Lumen Store demo, backed by the Django API in a separate repo (`../django`).

Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS v4, SWR.

## Setup

The Django API must be running first; `next build` fetches from it to prerender pages.

```bash
npm install
cp .env.example .env.local      # REVALIDATE_SECRET must match Django's
npm run dev                     # http://localhost:3000
# production
npm run build && npm start
```

| Var | Purpose |
|---|---|
| `DJANGO_API_URL` | Server-only API base, e.g. `http://localhost:8000/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | Public storefront URL (canonicals, sitemap, OG) |
| `REVALIDATE_SECRET` | Shared secret for `/api/revalidate` |

Demo customer (from Django `seed_demo`): `customer@example.com` / `Customer#2026`.

## Routes

| Route | Rendering |
|---|---|
| `/`, `/products/[slug]`, `/blog/[slug]`, `/[page]` | Fully static (prerendered, tag-revalidated) |
| `/products`, `/category/[slug]`, `/brand/[slug]`, `/blog`, `/blog/category/[slug]`, `/blog/tag/[slug]` | Static shell + streamed listing (filters/pagination via search params) |
| `/cart`, `/checkout`, `/orders`, `/orders/[id]`, `/wishlist`, `/account`, `/login`, `/register` | Client-rendered, per user, `noindex` |
| `/sitemap.xml`, `/robots.txt`, `/blog/rss.xml`, `/manifest.webmanifest` | Generated |
| `/opengraph-image`, `/products/[slug]/opengraph-image`, `/blog/[slug]/opengraph-image` | Generated 1200×630 OG cards |

## Auth (BFF)

Email + password. `/api/auth/{login,register,logout}` call Django and keep the JWTs in httpOnly cookies, which never reach browser JS. Client calls go through `/api/proxy/*`. That route forwards only an allowlist of paths (`cart`, `wishlist`, `orders`, `auth/me`, `auth/change-password`), rejects cross-origin writes, and refreshes the access token once on a 401. `src/proxy.ts` redirects signed-out users away from account routes.

## SEO

- `generateMetadata` on every route via `seoMetadata()`: title, description, canonical, robots, Open Graph (`article` for posts, with published/modified times, author and tags), Twitter card, and `product:price:*` meta.
- JSON-LD: Organization, WebSite + SearchAction, Product/Offer, BreadcrumbList, CollectionPage/ItemList, Blog, BlogPosting, WebPage.
- Flat, keyword-based URLs (`/products/<slug>`). Renamed slugs return a 308 to the new URL; unknown slugs return 404.
- Filtered, sorted or paginated listings get `noindex, follow`; tag pages and account pages are `noindex`. `robots.txt` disallows account routes, `/api/` and sort/search params.
- Sitemap with lastmod and product images, built from Django's `seo/sitemap/` endpoint. Blog RSS feed.
- Cache: data functions use `"use cache"` + `cacheTag`. Django calls `/api/revalidate` on content changes and the route runs `revalidateTag(tag, "max")`.
