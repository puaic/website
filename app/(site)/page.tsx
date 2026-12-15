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
  People,
  News,
  Involve,
  Title,
  Go,
} from "@/components/Sections";
export default function Home() {
  return (
    <>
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
              Exploring artificial intelligence through student-led research,
              hands-on projects and collaboration at Presidency University.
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
          <Showcase />
        </section>
        <section>
          <Projects />
        </section>
        <section>
          <Research />
        </section>
        <section>
          <div className="between">
            <Title label="Club activities" title="Gallery" />
            <Go href="/gallery">Activity gallery</Go>
          </div>
          <Gallery />
        </section>
        <section>
          <People preview />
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
