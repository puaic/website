import type { NextConfig } from "next";
const aliases: Record<string, string> = {
  index: "/",
  vision: "/about",
  history: "/about",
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
  async headers() {
    return ["/admin/:path*", "/api/:path*", "/events/:slug/register"].map(
      (source) => ({
        source,
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      }),
    );
  },
  images: {
    // Cloudinary is served directly by the allowlisted portrait loader.
    // The Next.js optimizer only handles local images.
    remotePatterns: [],
    localPatterns: ["/brand/**", "/titanic.jpg", "/neural.webp", "/alumni/*.webp"].map(
      (pathname) => ({ pathname, search: "" }),
    ),
    imageSizes: [32, 48, 64, 96, 128, 160, 192, 256, 320, 384, 480],
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      { source: "/research/:path*", destination: "/projects", permanent: true },
      { source: "/history/:path*", destination: "/about", permanent: true },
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
