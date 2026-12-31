import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Send titles and canonicals in the initial head, including for non-JS crawlers.
  htmlLimitedBots: /.*/,
  images: {
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: ["@tanstack/react-query"],
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
};

export default nextConfig;
