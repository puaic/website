import type { SiteData } from "@/lib/server/cms";
import Link from "@/components/FeedbackLink";
import { Header, Logo } from "@/components/Interactive";
import { socials, address, email } from "@/lib/content";
import "./atlas.css";
export function SiteFrame({
  children,
  site,
}: {
  children: React.ReactNode;
  site: SiteData;
}) {
  const settings = site.items.find((i) => i.kind === "settings")?.data;
  if (settings?.maintenance)
    return (
      <main className="wrap inner">
        <Logo />
        <h1>Scheduled maintenance</h1>
        <p>Please check back soon.</p>
      </main>
    );
  return (
    <div className="atlas">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header more={settings?.menu?.split(",").map((s) => s.trim())} />
      {site.offline && (
        <p role="status" className="wrap notice">
          Live updates are unavailable. Only permanent club information is
          shown.
        </p>
      )}
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer>
        <div className="wrap">
          <div className="imprint" aria-hidden="true">
            PUAIC<span>✳</span>
          </div>
          <div className="foot">
            <div>
              <Logo />
              <h2>{settings?.title || "Presidency University AI Club"}</h2>
              <p>
                {settings?.footer ||
                  "A student community for AI learning, research and practical projects."}
                <br />
                Department of Computer Science &amp; Engineering,
                <br />
                Presidency University
              </p>
              <address>{settings?.address || address}</address>
              <a href={"mailto:" + (settings?.email || email)}>
                {settings?.email || email}
              </a>
              {settings?.phone && <p>{settings.phone}</p>}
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
              {site.items
                .filter((i) => i.kind === "pages" && i.data.featured)
                .slice(0, 10)
                .map((i) => (
                  <Link key={i.id} href={"/pages/" + i.data.slug}>
                    {i.data.title}
                  </Link>
                ))}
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
            <a href="https://www.golammonayem.com/">Developer</a>
            <a href="#main">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
