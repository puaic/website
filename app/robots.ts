import { origin } from "@/lib/content";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/events/*/confirmation"],
    },
    sitemap: origin + "/sitemap.xml",
  };
}
