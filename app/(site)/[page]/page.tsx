import { notFound } from "next/navigation";
import {
  About,
  Areas,
  Contact,
  EventRow,
  Gallery,
  Go,
  Intro,
  Involve,
  News,
  People,
  Projects,
  Research,
} from "@/components/Sections";
import { pages } from "@/lib/content";
import { events } from "@/lib/events";
type Props = { params: Promise<{ page: string }> };
export function generateStaticParams() {
  return Object.keys(pages).map((page) => ({ page }));
}
export const dynamicParams = false;
async function data({ params }: Props) {
  const { page } = await params;
  if (!Object.hasOwn(pages, page)) notFound();
  const [title, copy] = pages[page as keyof typeof pages];
  return { page, title, copy };
}
export async function generateMetadata(props: Props) {
  const { title, copy } = await data(props);
  return { title, description: copy, openGraph: { title, description: copy } };
}
export default async function Page(props: Props) {
  const { page, title, copy } = await data(props);
  return (
    <div className="wrap inner">
      <Intro title={title} copy={copy} />
      {page === "people" && <People />}
      {page === "about" && (
        <div className="flow">
          <section>
            <About />
          </section>
          <section>
            <Areas />
          </section>
        </div>
      )}
      {page === "history" && (
        <>
          <p>
            PUAIC was founded in 2022 with ten members. By 2024, the club had
            grown to more than 50 members.
          </p>
          {events
            .filter((e) => e.published && e.archived)
            .map((e) => (
              <EventRow event={e} key={e.slug} />
            ))}
        </>
      )}
      {page === "projects" && <Projects />}
      {page === "research" && (
        <div className="flow">
          <section>
            <Research />
          </section>
          <section>
            <Areas />
          </section>
        </div>
      )}
      {page === "gallery" && <Gallery />}
      {page === "news" && <News />}
      {page === "contact" && <Contact />}
      {page === "membership" && <Involve />}
      {page === "credits" && (
        <>
          <h2>Original website</h2>
          <p>Design and development by Fardin Hasan Mayen.</p>
          <Go href="https://commons.wikimedia.org/wiki/File:RMS_Titanic_3.jpg">
            RMS Titanic photograph · Wikimedia Commons
          </Go>
        </>
      )}
    </div>
  );
}
