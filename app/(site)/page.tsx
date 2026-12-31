import { publicEvents } from "@/lib/public-event";
import { publicSite } from "@/lib/server/cms";
import { HomeBody } from "@/components/HomeBody";
import { Suspense } from "react";
export const metadata = { alternates: { canonical: "/" } };
async function HomeContent() {
  const [site, events] = await Promise.all([publicSite(), publicEvents()]);
  return <HomeBody site={site} events={events} />;
}
export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="homeLoading" role="status" aria-label="Loading homepage">
          <span className="homeLoadingIcon" aria-hidden="true" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
