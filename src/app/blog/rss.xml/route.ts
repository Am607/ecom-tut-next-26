import { cacheLife, cacheTag } from "next/cache";

import { getPosts, getSite } from "@/lib/api";
import { absoluteUrl } from "@/lib/config";

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

async function buildFeed() {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", "site");
  const [site, posts] = await Promise.all([getSite(), getPosts({ page: 1 })]);
  const items = posts.results.map((p) => `
    <item>
      <title>${esc(p.title)}</title>
      <link>${absoluteUrl(`/blog/${p.slug}`)}</link>
      <guid isPermaLink="true">${absoluteUrl(`/blog/${p.slug}`)}</guid>
      <description>${esc(p.excerpt)}</description>
      <pubDate>${new Date(p.published_at).toUTCString()}</pubDate>
      ${p.category ? `<category>${esc(p.category.name)}</category>` : ""}
      ${p.author ? `<dc:creator>${esc(p.author.name)}</dc:creator>` : ""}
    </item>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(site.site_name)} Journal</title>
    <link>${absoluteUrl("/blog")}</link>
    <description>${esc(site.default_meta_description)}</description>
    <language>en-us</language>
    <atom:link href="${absoluteUrl("/blog/rss.xml")}" rel="self" type="application/rss+xml" />${items}
  </channel>
</rss>`;
}

export async function GET() {
  return new Response(await buildFeed(), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
