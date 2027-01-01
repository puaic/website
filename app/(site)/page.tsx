import { publicEvents } from "@/lib/public-event";
import { publicSite } from "@/lib/server/cms";
import { HomeBody } from "@/components/HomeBody";
export const metadata = { alternates: { canonical: "/" } };
export default async function Home() {
  const [site, events] = await Promise.all([publicSite(), publicEvents()]);
  return <HomeBody site={site} events={events} />;
}
