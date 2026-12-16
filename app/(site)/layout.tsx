import Link from "next/link";
import { Header, Logo } from "@/components/Interactive";
import { socials, address, email } from "@/lib/content";
export default function Site({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer>
        <div className="wrap between footerTitle">
          <strong>Presidency University AI Club</strong>
          <a className="textLink" href="#main">
            Back to top ↑
          </a>
        </div>
        <div className="wrap">
          <div className="foot">
            <div>
              <Logo />
              <p>
                A student community for AI learning, research and practical
                projects.
                <br />
                Department of Computer Science &amp; Engineering,
                <br />
                Presidency University
              </p>
              <address>{address}</address>
              <a href={"mailto:" + email}>{email}</a>
            </div>
            <div>
              <strong>Club</strong>
              <Link href="/about">About</Link>
              <Link href="/people">People</Link>
              <Link href="/history">History</Link>
              <Link href="/membership">Membership</Link>
            </div>
            <div>
              <strong>Explore</strong>
              <Link href="/events">Events</Link>
              <Link href="/projects">Projects</Link>
              <Link href="/research">Research</Link>
              <Link href="/gallery">Gallery</Link>
              <Link href="/news">News</Link>
            </div>
            <div>
              <strong>Connect</strong>
              {socials.map(([name, url]) => (
                <a href={url} key={url}>
                  {name} ↗
                </a>
              ))}
              <Link href="/contact">Contact</Link>
            </div>
          </div>
          <div className="between bottom">
            <span>
              © {new Date().getFullYear()} Presidency University AI Club
            </span>
            <Link href="/credits">Website credits</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
