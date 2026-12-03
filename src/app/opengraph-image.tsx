import { getSite } from "@/lib/api";
import { OG_SIZE, ogCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Store preview";

export default async function Image() {
  const site = await getSite();
  return ogCard({ siteName: site.site_name, eyebrow: "Online store", title: site.tagline, subtitle: site.default_meta_description });
}
