import { T } from "@/components/Language";
import { RichText, inline } from "./RichText";
import { LocalizedRichText } from "./LocalizedRichText";
import Link from "@/components/FeedbackLink";
import { Media } from "./Interactive";
import { Go, Gallery } from "./Sections";
import {
  publicPath,
  type Content,
  type Publication,
  type Kind,
} from "@/lib/cms";
import type { SiteData } from "@/lib/server/cms";
import { socialPortrait } from "@/lib/cloudinary";
export function Picture({
  src,
  alt,
  focus,
  sizes,
}: {
  src: string;
  alt: string;
  focus?: string;
  sizes?: string;
}) {
  return (
    <div className="visual banner">
      <Media
        src={src.startsWith("v") ? socialPortrait(src) : src}
        alt={alt}
        focus={focus}
        sizes={sizes}
      />
    </div>
  );
}
export function Blocks({ data: d }: { data: Content }) {
  return (
    <>
      {d.image && (
        <Picture src={d.image} alt={d.alt || d.title} focus={d.focus} />
      )}
      {d.body && <LocalizedRichText text={d.body} />}
      {d.blocks?.map(({ kind, text, value, caption }, i) => {
        switch (kind) {
          case "heading":
            return <h2 key={i}><T>{text}</T></h2>;
          case "list":
            return (
              <ul key={i}>
                {text.split("\n").map((s, k) => (
                  <li key={k}>{inline(s)}</li>
                ))}
              </ul>
            );
          case "link":
            return (
              <Go key={i} href={value}>
                <T>{text}</T>
              </Go>
            );
          case "faq":
            return (
              <details key={i}>
                <summary><T>{text}</T></summary>
                <p><T>{value}</T></p>
              </details>
            );
          case "image":
            return caption ? (
              <figure key={i}>
                <Picture src={value} alt={text} />
                <figcaption><T>{caption}</T></figcaption>
              </figure>
            ) : (
              <Picture key={i} src={value} alt={text} />
            );
          default:
            return <RichText key={i} text={text} />;
        }
      })}
      {d.url && <Go href={d.url}><T>{d.action || "Learn more"}</T></Go>}
    </>
  );
}
export function Story({ item }: { item: Publication }) {
  const d = item.data;
  return (
    <article className="wrap inner">
      {d.category && !/^project spotlight$/i.test(d.category.trim()) && <small><T>{d.category}</T></small>}
      <h1><T>{d.title}</T></h1>
      <p><T>{d.summary}</T></p>
      <Blocks data={d} />
      {d.github && <Go href={d.github}><T>GitHub</T></Go>}
    </article>
  );
}
export function Feed({
  site,
  kind,
  limit,
}: {
  site: SiteData;
  kind: Kind;
  limit?: number;
}) {
  const records = site.items
    .filter((i) => i.kind === kind)
    .sort((a, b) => Number(!!b.data.featured) - Number(!!a.data.featured))
    .slice(0, limit);
  if (!records.length) return kind === "gallery" ? <Gallery /> : null;
  return (
    <div>
      {records.map(({ id, data: d }) => (
        <article
          key={id}
          className={kind === "projects" ? "split project" : "article"}
        >
          {d.image && (
            <Picture src={d.image} alt={d.alt || d.title} focus={d.focus} />
          )}
          <div>
            {d.category && !/^project spotlight$/i.test(d.category.trim()) && (
              <small><T>{d.category}</T></small>
            )}
            <h3>
              <Link href={publicPath(kind, d.slug)}><T>{d.title}</T></Link>
            </h3>
            <p><T>{d.summary}</T></p>
            {d.tags && (
              <div className="tags">
                {d.tags.split(",").map((t, i) => (
                  <span key={i}><T>{t.trim()}</T></span>
                ))}
              </div>
            )}
            <div className="actions">
              <Go href={publicPath(kind, d.slug)}><T>Read more</T></Go>
              {d.url && <Go href={d.url}><T>{d.action || "Learn more"}</T></Go>}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
