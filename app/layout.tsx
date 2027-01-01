import { siteShareImage } from "@/lib/share-preview";
import { PressFeedback } from "@/components/FeedbackLink";
import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/dm-sans";
import "@fontsource/hind-siliguri/bengali-400.css";
import "@fontsource/hind-siliguri/bengali-600.css";
import "@fontsource/hind-siliguri/bengali-700.css";
import "./globals.css";
import { origin, address, email } from "@/lib/content";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "Presidency University AI Club | PUAIC",
    template: "%s | PUAIC",
  },
  description:
    "Explore artificial intelligence with students at Presidency University, Dhaka. Find workshops, hackathons and projects.",
  openGraph: {
    title: "Presidency University AI Club",
    description: "Explore artificial intelligence with students at Presidency University, Dhaka. Find workshops, hackathons and projects.",
    siteName: "Presidency University AI Club",
    type: "website",
    images: [siteShareImage],
  },
  twitter: { card: "summary_large_image", images: [siteShareImage.url] },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Presidency University AI Club",
              alternateName: "PUAIC",
              url: origin,
              email,
              address,
              foundingDate: "2026",
              logo: origin + "/brand/wordmark.png",
              parentOrganization: {
                "@type": "Organization",
                name: "Department of Computer Science & Engineering, Presidency University",
              },
            }),
          }}
        />
        <PressFeedback />
        {children}
      </body>
    </html>
  );
}
