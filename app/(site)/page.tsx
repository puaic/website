import { publicEvents } from "@/lib/public-event";
import { published } from "@/lib/server/cms";
import { HomeBody } from "@/components/HomeBody";
export const metadata = { alternates: { canonical: "/" } };
export default async function Home() {
  const [site, events] = await Promise.all([published(), publicEvents()]);
  return <HomeBody site={site} events={events} />;
}
