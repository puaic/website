import { T } from "@/components/Language";
import { RegistrationSpotlights, SpotlightProvider, Indicator } from "./Spotlight";
import { feed } from "@/lib/server/spotlight";
import { cmsEnabled } from "@/lib/server/cms";
import Link from "@/components/FeedbackLink";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Sculpture } from "@/components/Sculpture";
import {
  About,
  Areas,
  Showcase,
  Involve,
  Title,
  Go,
} from "@/components/Sections";
import { PeoplePreview } from "@/components/Directory";
import { Feed, Blocks } from "./Editorial";
import { roster } from "@/lib/roster";
import type { SiteData } from "@/lib/server/cms";
import { publicEvents } from "@/lib/public-event";
import { HomeStats } from "./HomeStats";
import { clubStatistics } from "@/lib/club-stats";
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
    "club-stats": !site.offline && clubStatistics(d?.clubStats).enabled && <HomeStats stats={clubStatistics(d?.clubStats)} />,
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
          <Go href="/projects"><T>All projects</T></Go>
        </div>
        <Feed site={site} kind="projects" limit={3} />
      </>
    ),
    gallery: site.items.some((i) => i.kind === "gallery") && (
      <>
        <div className="between">
          <Title label="Club activities" title="Gallery" />
          <Go href="/gallery"><T>Activity gallery</T></Go>
        </div>
        <Feed site={site} kind="gallery" limit={2} />
      </>
    ),
    people: !site.offline && (
      <PeoplePreview directory={roster(site).directory} />
    ),
    membership: <Involve />,
  };
  const chapters = d?.sections?.split(",").map((k) => k.trim()) || [
    "about",
    "events",
    "membership",
  ];
  const order = chapters.includes("events") ? chapters.flatMap(k=>k==="events"?["club-stats",k]:[k]) : [...chapters,"club-stats"];
  return (
    <SpotlightProvider
      initial={{ ...feed(items, d?.spotlight, undefined, site.items), offline: site.offline }}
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
                <T>{d?.title || "Presidency"}</T> <T>{d?.subtitle || "University"}</T>
              </strong>
              <span><T>{d?.highlight || "AI Club"}</T></span>
            </h1>
            <p>
              <T>{d?.summary ||
                "Student-led AI learning and research at Presidency University."}</T>
            </p>
            <div className="actions">
              <Link className="btn" href={d?.url || "/events"}>
                <T>{d?.action || "Explore Events"}</T> <ArrowRight />
              </Link>
              <Link
                className="btn secondary"
                href={d?.destination || "/projects"}
              >
                <T>{d?.secondary || "Discover Our Projects"}</T> <ArrowUpRight />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <RegistrationSpotlights />
      <nav className="atlasIndex wrap" aria-label="Explore the club">
        {[
          ["/people", "People"],
          ["/gallery", "Gallery"],
          ["/membership", "Membership"],
        ].map(([url, name]) => (
          <Link key={url} href={url}>
            <T>{name}</T>
            <ArrowUpRight aria-hidden />
          </Link>
        ))}
      </nav>
      <div id="explore" className="flow homeFlow">
        <T>{d?.blocks?.length ? (
          <section className="homeChapter">
            <h2><T>Club updates</T></h2>
            <Blocks data={{ ...d, url: undefined }} />
          </section>
        ) : null}</T>
        {order
          .filter((k) => !["news", "history", "research"].includes(k))
          .map((k) =>
            content[k] ? (
              <section key={k} id={k} className="homeChapter">
                <T>{content[k]}</T>
              </section>
            ) : null,
          )}
      </div>
    </SpotlightProvider>
  );
}
