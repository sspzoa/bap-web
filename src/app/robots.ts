import type { MetadataRoute } from "next";
import { BRAND } from "@/sites/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: new URL("/sitemap.xml", BRAND.url).href,
  };
}
