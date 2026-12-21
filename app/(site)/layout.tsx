import { SiteFrame } from "@/components/SiteFrame";
import { publicSite } from "@/lib/server/cms";
// CMS reads opt into request-time rendering to enforce publication windows.
export default async function Site({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SiteFrame site={await publicSite()}>{children}</SiteFrame>;
}
