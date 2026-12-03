import { getPost, getSite } from "@/lib/api";
import { OG_SIZE, ogCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Article preview";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, site] = await Promise.all([getPost(slug), getSite()]);
  if (!post) return ogCard({ siteName: site.site_name, title: site.tagline });
  return ogCard({
    siteName: site.site_name,
    eyebrow: `${post.category?.name ?? "Journal"} · ${post.reading_time} min read`,
    title: post.title,
    subtitle: post.author ? `By ${post.author.name}` : undefined,
    image: post.seo.has_custom_og_image ? post.seo.og_image : post.cover_image,
    fullBleed: post.seo.has_custom_og_image,
  });
}
