import { T } from "@/components/Language";
import { getEvent } from "@/lib/public-event";
import { Go, Intro } from "@/components/Sections";
export const metadata = {
  title: "Registration status",
  robots: { index: false },
};
export default async function Confirmation({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const e = await getEvent(params);
  return (
    <div className="wrap inner">
      <Intro
        title="No confirmed registration"
        label={e.title}
        copy="This page is not proof of registration. No participant record is available."
      />
      <Go href={"/events/" + e.slug}><T>Return to event</T></Go>
    </div>
  );
}
