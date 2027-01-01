import { siteShareImage } from "@/lib/share-preview";
import { publicSite } from "@/lib/server/cms";
import { EventDetail } from "@/components/EventDetail";
import { getEvent } from "@/lib/public-event";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const e = await getEvent(params);
  return {
    title: e.title,
    alternates: { canonical: "/events/" + e.slug },
    robots: { index: e.slug !== "demo-workshop" },
    description: e.description,
    openGraph: {
      title: e.title,
      description: e.description,
      url: "/events/" + e.slug,
      images: [siteShareImage],
    },
  };
}
export default async function Detail({ params }: Props) {
  const [e, site] = await Promise.all([getEvent(params), publicSite()]);
  return (
    <EventDetail
      e={e}
      feature={
        site.items.find((i) => i.kind === "event" && i.data.slug === e.slug)
          ?.data
      }
    />
  );
}
