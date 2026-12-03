import type { MetadataRoute } from "next";

import { getSite } from "@/lib/api";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const site = await getSite();
  return {
    name: site.site_name,
    short_name: site.site_name,
    description: site.default_meta_description,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#18181b",
    icons: [{ src: "/icon", sizes: "512x512", type: "image/png" }],
  };
}
