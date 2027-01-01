import { Spotlight, SpotlightProvider, Indicator } from "./Spotlight";
import { feed } from "@/lib/server/spotlight";
import { cmsEnabled } from "@/lib/server/cms";
import Link from "@/components/FeedbackLink";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Sculpture } from "@/components/Sculpture";
import {
  About,
  Areas,
  Showcase,
  Research,
  Involve,
  Title,
  Go,
} from "@/components/Sections";
import { PeoplePreview } from "@/components/Directory";
import { Feed, Blocks } from "./Editorial";
import { roster } from "@/lib/roster";
import type { SiteData } from "@/lib/server/cms";
import { publicEvents } from "@/lib/public-event";
const chapterLabels: Record<string, string> = {
  about: "About the club",
  areas: "What we learn",
  events: "Events & workshops",
  projects: "Projects & student work",
  research: "Research & innovation",
  gallery: "Club in pictures",
  people: "Club leadership",
  membership: "Get involved",
};
export async function HomeBody({
  site,
  events,
  preview = false,
}: {
  site: SiteData;
  events?: Awaited<ReturnType<typeof publicEvents>>;
  preview?: boolean;
}) {
  const items = events ?? (await publicEvents()),
    d = site.items.find((i) => i.kind === "home")?.data;
  const content: Record<string, React.ReactNode> = {
    about: <About />,
    areas: <Areas />,
    events: (
      <Showcase
        items={items}
        recaps={site.items
          .filter((i) => i.kind === "event")
          .map((i) => i.data.slug)}
      />
    ),
    projects: site.items.some((i) => i.kind === "projects") && (
      <>
        <div className="between">
          <Title label="Student work" title="Projects" />
          <Go href="/projects">All projects</Go>
        </div>
        <Feed site={site} kind="projects" limit={3} />
      </>
    ),
    research: <Research />,
    gallery: site.items.some((i) => i.kind === "gallery") && (
      <>
        <div className="between">
          <Title label="Club activities" title="Gallery" />
          <Go href="/gallery">Activity gallery</Go>
        </div>
        <Feed site={site} kind="gallery" limit={2} />
      </>
    ),
    people: !site.offline && (
      <PeoplePreview directory={roster(site).directory} />
    ),
    membership: <Involve />,
  };
  const order = d?.sections?.split(",").map((k) => k.trim()) || [
    "about",
    "events",
    "membership",
  ];
  return (
    <SpotlightProvider
      initial={{ ...feed(items, d?.spotlight), offline: site.offline }}
      preview={preview || !cmsEnabled()}
    >
      <link
        rel="preload"
        href="/neural.webp"
        media="(min-width: 601px)"
        as="image"
        fetchPriority="high"
      />
      <link
        rel="preload"
        href="/neural-small.webp"
        media="(max-width: 600px)"
        as="image"
        fetchPriority="high"
      />
      <section className="hero">
        <div className="wrap stage">
          <Sculpture />
          <div className="heroCopy">
            <Indicator />
            <h1>
              <strong>
                {d?.title || "Presidency"} {d?.subtitle || "University"}
              </strong>
              <span>{d?.highlight || "AI Club"}</span>
            </h1>
            <p>
              {d?.summary ||
                "Student-led AI learning and research at Presidency University."}
            </p>
            <div className="actions">
              <Link className="btn" href={d?.url || "/events"}>
                {d?.action || "Explore Events"} <ArrowRight />
              </Link>
              <Link
                className="btn secondary"
                href={d?.destination || "/projects"}
              >
                {d?.secondary || "Discover Our Projects"} <ArrowUpRight />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <Spotlight />
      <nav className="atlasIndex wrap" aria-label="Explore the club">
        {[
          ["/people", "People"],
          ["/research", "Research"],
          ["/gallery", "Gallery"],
        ].map(([url, name]) => (
          <Link key={url} href={url}>
            {name}
            <ArrowUpRight aria-hidden />
          </Link>
        ))}
      </nav>
      <div id="explore" className="flow homeFlow">
        {d?.blocks?.length ? (
          <section className="homeChapter">
            <div className="chapterLabel">Club updates</div>
            <Blocks data={{ ...d, url: undefined }} />
          </section>
        ) : null}
        {order
          .filter((k) => k !== "news")
          .map((k) =>
            content[k] ? (
              <section key={k} id={k} className="homeChapter">
                <div className="chapterLabel">{chapterLabels[k]}</div>
                {content[k]}
              </section>
            ) : null,
          )}
      </div>
    </SpotlightProvider>
  );
}
