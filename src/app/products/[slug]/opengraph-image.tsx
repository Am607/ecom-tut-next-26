import { getProduct, getSite } from "@/lib/api";
import { OG_SIZE, ogCard } from "@/lib/og";
import { formatPrice } from "@/lib/utils";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Product preview";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, site] = await Promise.all([getProduct(slug), getSite()]);
  if (!product) return ogCard({ siteName: site.site_name, title: site.tagline });
  return ogCard({
    siteName: site.site_name,
    eyebrow: product.brand?.name ?? product.category.name,
    title: product.name,
    subtitle: product.short_description,
    image: product.seo.has_custom_og_image ? product.seo.og_image : product.images[0]?.url,
    fullBleed: product.seo.has_custom_og_image,
    price: formatPrice(product.final_price, product.currency),
    badge: product.on_sale ? `−${product.discount_percent}%` : undefined,
  });
}
