import { SiteFrame } from "@/components/SiteFrame";
import { published } from "@/lib/server/cms";
export const dynamic = "force-dynamic";
export default async function Site({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SiteFrame site={await published()}>{children}</SiteFrame>;
}
