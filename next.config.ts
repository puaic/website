import type { NextConfig } from "next";
const aliases: Record<string, string> = {
  index: "/",
  vision: "/about",
  history: "/history",
  panelMem: "/people",
  past: "/events?view=past",
  upcoming: "/events",
  news: "/news",
  contact: "/contact",
  joinUs: "/membership",
  thanks: "/membership",
  dev: "/credits",
};
const config: NextConfig = {
  devIndicators: false,
  turbopack: {
    resolveAlias:
      process.env.NODE_ENV === "production"
        ? { "@/components/admin/Studio": "./lib/admin-disabled.ts" }
        : {},
  },
  poweredByHeader: false,
  images: {
    // Cloudinary is served directly by the allowlisted portrait loader.
    // The Next.js optimizer only handles local images.
    remotePatterns: [],
    imageSizes: [32, 48, 64, 96, 128, 160, 192, 256, 320, 384, 480],
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      ...Object.entries(aliases).map(([file, destination]) => ({
        source: "/" + file + ".html",
        destination,
        permanent: true,
      })),
      {
        source: "/puaiclogo.png",
        destination: "/brand/wordmark.png",
        permanent: true,
      },
    ];
  },
};
export default config;
