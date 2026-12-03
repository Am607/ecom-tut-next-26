import type { Metadata } from "next";

import { absoluteUrl } from "./config";
import type { SEO } from "./types";

type Options = {
  type?: "website" | "article";
  /** Use the route's generated opengraph-image instead of an explicit image. */
  generatedImage?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
  section?: string;
  other?: Record<string, string>;
};

/** Build Next.js Metadata from Django's resolved `seo` block. */
export function seoMetadata(seo: SEO, opts: Options = {}): Metadata {
  const images = !opts.generatedImage && seo.og_image ? [{ url: seo.og_image, width: 1200, height: 630 }] : undefined;
  const canonical = seo.canonical || absoluteUrl(seo.path);
  const base: Metadata = {
    title: seo.title,
    description: seo.description,
    alternates: { canonical },
    robots: seo.noindex ? { index: false, follow: true } : { index: true, follow: true },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, ...(images ? { images: images.map((i) => i.url) } : {}) },
    ...(opts.other ? { other: opts.other } : {}),
  };
  // Only set `images` when explicit: even an undefined key would override the route's opengraph-image file.
  const og = { url: canonical, title: seo.title, description: seo.description, siteName: seo.site_name, ...(images ? { images } : {}) };
  if (opts.type === "article") {
    base.openGraph = {
      ...og,
      type: "article",
      publishedTime: opts.publishedTime,
      modifiedTime: opts.modifiedTime,
      authors: opts.authors,
      tags: opts.tags,
      section: opts.section,
    };
  } else {
    base.openGraph = { ...og, type: "website" };
  }
  return base;
}

export const NOINDEX: Metadata = { robots: { index: false, follow: false } };
