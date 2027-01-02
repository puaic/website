import { T } from "@/components/Language";
import type { SiteData } from "@/lib/server/cms";
import Link from "@/components/FeedbackLink";
import { Header, Logo } from "@/components/Interactive";
import { socials, address, email } from "@/lib/content";
import "./atlas.css";
import { LanguageProvider, LanguageSwitch } from "./Language";
import { bilingualFields } from "@/lib/cms";
import { normalizeCopy } from "@/lib/bangla";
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
        <h1><T>Scheduled maintenance</T></h1>
        <p><T>Please check back soon.</T></p>
      </main>
    );
  const custom: Record<string,string> = {};
  for (const {data,kind} of site.items) {
    if (kind === "people" && data.bengali) custom[normalizeCopy(data.title)] = data.bengali;
    for (const field of bilingualFields) {
      const original = data[field], translation = data.bn?.[field];
      if (original && translation) {
        custom[normalizeCopy(original)] = translation;
        const from = original.split("\n"), to = translation.split("\n");
        if (from.length === to.length) from.forEach((line, i) => { if (line.trim() && to[i].trim()) custom[normalizeCopy(line)] = to[i]; });
      }
    }
  }
  return (
    <LanguageProvider custom={custom}>
    <div className="atlas">
      <a href="#main" className="skip"><T>
        Skip to content
      </T></a>
      <Header />
      {site.offline && (
        <p role="status" className="wrap notice"><T>
          Live updates are unavailable. Only permanent club information is
          shown.
        </T></p>
      )}
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer>
        <div className="wrap">
          <div className="foot">
            <div>
              <div className="footerBrand" aria-hidden="true">
                {Array.from("PUAIC").map((letter, i) => <span key={i} className="footerLetter" data-letter={letter} style={{ "--letter": i } as React.CSSProperties}><T>{letter}</T></span>)}
              </div>
              <h2><T>{settings?.title || "Presidency University AI Club"}</T></h2>
              <p>
                <T>{settings?.footer ||
                  "A student community for AI learning, research and practical projects."}</T>
                <br /><T>
                Department of Computer Science &amp; Engineering,
                </T><br /><T>
                Presidency University
              </T></p>
              <address><T>{settings?.address || address}</T></address>
              <a href={"mailto:" + (settings?.email || email)}>
                <T>{settings?.email || email}</T>
              </a>
              {settings?.phone && <p><T>{settings.phone}</T></p>}
            </div>
            <div>
              <strong><T>Club</T></strong>
              <Link href="/about"><T>About</T></Link>
              <Link href="/people"><T>People</T></Link>
              <Link href="/alumni"><T>Alumni</T></Link>
              <Link href="/membership"><T>Membership</T></Link>
              <Link href="/membership#benefits"><T>Membership Benefits</T></Link>
            </div>
            <div>
              <strong><T>Explore</T></strong>
              <Link href="/events"><T>Events</T></Link>
              <Link href="/projects"><T>Projects</T></Link>
              <Link href="/gallery"><T>Gallery</T></Link>
              {site.items
                .filter((i) => i.kind === "pages" && i.data.featured)
                .slice(0, 10)
                .map((i) => (
                  <Link key={i.id} href={"/pages/" + i.data.slug}>
                    <T>{i.data.title}</T>
                  </Link>
                ))}
            </div>
            <div>
              <strong><T>Connect</T></strong>
              {socials.map(([name, url]) => (
                <a href={url} key={url}>
                  <T>{name}</T> ↗
                </a>
              ))}
              <Link href="/contact"><T>Contact</T></Link>
            </div>
          </div>
          <div className="between bottom">
            <span>
              © {new Date().getFullYear()}<T> Presidency University AI Club
            </T></span>
            <a href="https://www.golammonayem.com/"><T>Developer</T></a>
            <a href="#main"><T>Back to top ↑</T></a>
            <LanguageSwitch className="footerLanguage" />
          </div>
        </div>
      </footer>
    </div>
    </LanguageProvider>
  );
}
