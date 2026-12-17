import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Sculpture } from "@/components/Sculpture";
import {
  About,
  Areas,
  Showcase,
  Projects,
  Research,
  Gallery,
  News,
  Involve,
  Title,
  Go,
} from "@/components/Sections";
import { PeoplePreview } from "@/components/Directory";
import { gallery } from "@/lib/content";
import { publicEvents } from "@/lib/public-event";
export const metadata = { alternates: { canonical: "/" } };
export default async function Home() {
  const items = await publicEvents();
  return (
    <>
      <link rel="preload" href="/neural.webp" as="image" fetchPriority="high" />
      <section className="hero">
        <div className="wrap stage">
          <Sculpture />
          <div className="heroCopy">
            <div className="eyebrow">
              <i />
              Student-led · Dhaka, Bangladesh
            </div>
            <h1>
              Presidency
              <br />
              University
              <br />
              <span>AI Club</span>
            </h1>
            <p>
              We bring students together to explore AI through research,
              practical experiments, technical workshops and collaborative
              projects.
            </p>
            <div className="actions">
              <Link className="btn" href="/events">
                Explore Events <ArrowRight />
              </Link>
              <Link className="btn secondary" href="/projects">
                Discover Our Projects <ArrowUpRight />
              </Link>
            </div>
          </div>
          <a className="scroll mono" href="#about">
            <ArrowDown size={17} />
            Scroll to explore
          </a>
        </div>
      </section>
      <div className="wrap flow">
        <section id="about">
          <About />
        </section>
        <section>
          <Areas />
        </section>
        <section>
          <Showcase items={items} />
        </section>
        <section>
          <Projects />
        </section>
        <section>
          <Research />
        </section>
        {gallery.length > 0 && (
          <section>
            <div className="between">
              <Title label="Club activities" title="Gallery" />
              <Go href="/gallery">Activity gallery</Go>
            </div>
            <Gallery />
          </section>
        )}
        <section>
          <PeoplePreview />
        </section>
        <section className="split">
          <Title label="Announcements" title="Club news" />
          <News />
        </section>
        <section>
          <Involve />
        </section>
      </div>
    </>
  );
}
