import type {
  BlogPosting,
  BreadcrumbList,
  CollectionPage,
  ItemList,
  Organization,
  Product,
  WebSite,
  WithContext,
} from "schema-dts";

import { absoluteUrl, SITE_URL } from "./config";
import type { Crumb, PostDetail, ProductCard, ProductDetail, SiteSettings } from "./types";

export function organizationLd(site: SiteSettings): WithContext<Organization> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: site.site_name,
    url: SITE_URL,
    logo: site.logo ?? absoluteUrl("/icon"),
    email: site.contact_email || undefined,
    telephone: site.contact_phone || undefined,
    sameAs: site.social_links,
  };
}

export function websiteLd(site: SiteSettings): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: site.site_name,
    url: SITE_URL,
    description: site.default_meta_description,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/products?q={search_term_string}` },
      // schema-dts doesn't model the query-input shorthand Google expects
      ...({ "query-input": "required name=search_term_string" } as object),
    },
  };
}

export function breadcrumbLd(crumbs: Crumb[]): WithContext<BreadcrumbList> {
  const items = [{ name: "Home", path: "/" }, ...crumbs];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export function productLd(p: ProductDetail): WithContext<Product> {
  const url = absoluteUrl(`/products/${p.slug}`);
  const validUntil = new Date(p.updated_at);
  validUntil.setUTCFullYear(validUntil.getUTCFullYear() + 1);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.name,
    description: p.seo.description,
    image: p.images.map((i) => i.url),
    sku: p.sku,
    ...(p.gtin ? { gtin: p.gtin } : {}),
    brand: p.brand ? { "@type": "Brand", name: p.brand.name } : undefined,
    category: p.category.name,
    url,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: p.currency,
      price: p.final_price,
      priceValidUntil: validUntil.toISOString().slice(0, 10),
      availability: p.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#organization` },
    },
  };
}

export function itemListLd(products: ProductCard[], startIndex = 0): ItemList {
  return {
    "@type": "ItemList",
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: startIndex + i + 1,
      url: absoluteUrl(`/products/${p.slug}`),
      name: p.name,
    })),
  };
}

export function collectionLd(opts: { name: string; description: string; path: string; products: ProductCard[] }): WithContext<CollectionPage> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: itemListLd(opts.products),
  };
}

export function blogPostingLd(post: PostDetail, site: SiteSettings): WithContext<BlogPosting> {
  const url = absoluteUrl(`/blog/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.seo.description,
    image: post.cover_image ? [post.cover_image] : undefined,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    author: post.author ? { "@type": "Person", name: post.author.name } : undefined,
    publisher: { "@type": "Organization", name: site.site_name, logo: site.logo ?? undefined },
    mainEntityOfPage: url,
    articleSection: post.category?.name,
    keywords: post.tags.map((t) => t.name).join(", ") || undefined,
    wordCount: undefined,
  };
}
