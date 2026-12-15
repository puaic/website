import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import { origin } from "@/lib/content";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "Presidency University AI Club | PUAIC",
    template: "%s | PUAIC",
  },
  description:
    "Explore artificial intelligence with students at Presidency University, Dhaka. Find workshops, hackathons and projects.",
  icons: { icon: "/brand/wordmark.png" },
  openGraph: {
    title: "Presidency University AI Club",
    images: ["/brand/wordmark.png"],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
