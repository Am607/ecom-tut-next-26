import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/cart", "/checkout", "/account", "/orders", "/wishlist", "/login", "/register", "/*?*sort=", "/*?*q="],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
