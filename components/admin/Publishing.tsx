import { loadEvent, listEvents } from "@/lib/server/store";
import { EventDetail } from "../EventDetail";
import Link from "@/components/FeedbackLink";
import { notFound } from "next/navigation";
import { modules, type Kind } from "@/lib/cms";
import {
  catalog,
  entry,
  versionList,
  revision,
  published,
  overlay,
  editable,
} from "@/lib/server/cms";
import { kindSchema, keySchema } from "@/lib/server/cms-schema";
import { db, rows } from "@/lib/server/db";
import type { Actor } from "@/lib/server/security";
import { roster } from "@/lib/roster";
import { pages } from "@/lib/content";
import { ContentEditor } from "./ContentEditor";
import { Story } from "../Editorial";
import { PageBody } from "../PageBody";
import { SiteFrame } from "../SiteFrame";
import { HomeBody } from "../HomeBody";
import { ProfileView } from "../ProfileView";
import { people as original } from "@/lib/people";
export type Query = Record<string, string | string[] | undefined>;
export const pageIndex = (q: Query) =>
  Math.max(0, Math.min(10000, parseInt(String(q.page), 10) || 0));
export const dateLabel = (d: Date) =>
  new Date(d).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short",
  });
export async function ContentPreview({
  actor,
  id,
}: {
  actor: Actor;
  id: string;
}) {
  const doc = keySchema.safeParse(id).success && (await entry(id));
  if (!doc || doc.deleted) notFound();
  editable(actor, doc.kind);
  const current = await published();
  if (current.offline) return <p role="alert">Content preview unavailable.</p>;
  const site = overlay(current, doc),
    team = roster(site),
    p = team.profiles.find((i) => i.id === id);
  const event =
    doc.kind === "event" ? await loadEvent(doc.data.slug, false) : null;
  return (
    <>
      <div className="envFlag draftBar">
        CMS CONTENT PREVIEW · {doc.data.title} · v{doc.version} · Links open
        published pages{" "}
        <Link href={"/admin/content/" + doc.kind + "/" + id}>
          Back to editor
        </Link>
      </div>
      <SiteFrame site={site}>
        {event ? (
          <EventDetail e={event} feature={doc.data} preview />
        ) : p ? (
          <ProfileView {...team} p={p} bengali={doc.data.bengali} />
        ) : doc.kind === "committee" ? (
          <PageBody site={site} page="people" />
        ) : doc.kind === "intro" ? (
          <PageBody
            site={site}
            page={doc.data.slug as keyof typeof pages}
            preview
          />
        ) : ["settings", "home"].includes(doc.kind) ? (
          <HomeBody site={site} preview />
        ) : doc.kind === "campaign" ? (
          <PageBody site={site} page="membership" preview />
        ) : (
          <Story item={doc} />
        )}
      </SiteFrame>
    </>
  );
}
export async function Publishing({
  path,
  actor,
  query,
}: {
  path: string;
  actor: Actor;
  query: Query;
}) {
  const [, section = "all", id, extra] = path.split("/");
  if (extra || actor.role === "reviewer") notFound();
  const kind = kindSchema.safeParse(section);
  if (id) {
    if (!kind.success) notFound();
    editable(actor, kind.data);
    const doc =
      id === "new"
        ? undefined
        : keySchema.safeParse(id).success
          ? await entry(id)
          : undefined;
    if (id !== "new" && (!doc || doc.kind !== section)) notFound();
    const [site, history, images, events, live] = await Promise.all([
      section === "committee" ? published() : undefined,
      doc ? versionList(id) : [],
      ["committee", "campaign", "settings"].includes(section)
        ? []
        : rows<{ id: string; alt: string }>(
            db(),
            "SELECT id,alt FROM cms_media ORDER BY uploaded_at DESC LIMIT 200",
          ),
      section === "home" ? listEvents(false) : [],
      doc?.live && doc.live !== doc.version
        ? revision(id, doc.live)
        : undefined,
    ]);
    if (site?.offline) return <p role="alert">Content store unavailable</p>;
    return (
      <ContentEditor
        events={events}
        key={id + "-" + doc?.version}
        kind={kind.data}
        item={doc}
        live={live?.data ?? (doc?.live ? doc.data : undefined)}
        history={history.map((v) => ({
          revision: v.revision,
          date: dateLabel(v.created_at),
        }))}
        people={(site?.items ?? [])
          .filter((i) => i.kind === "people")
          .map((i) => ({ id: i.id, label: i.data.title }))}
        assets={[
          ...images.map((i) => ({ id: "/api/media/" + i.id, label: i.alt })),
          { id: "/titanic.jpg", label: "RMS Titanic" },
          ...original
            .filter((p) => p.portrait)
            .map((p) => ({ id: p.portrait!, label: p.fullName })),
        ]}
      />
    );
  }
  if (!kind.success && section !== "all" && section !== "trash") notFound();
  const page = pageIndex(query),
    search = String(query.q || "").slice(0, 100);
  const result = await catalog(
    kind.success ? kind.data : (section as "all" | "trash"),
    search,
    page,
  );
  const url = "?q=" + encodeURIComponent(search) + "&page=";
  return (
    <>
      <div className="opTitle">
        <div>
          <p className="eyebrow">Publication desk</p>
          <h1>
            {kind.success
              ? modules[kind.data]
              : section === "trash"
                ? "Recycle bin"
                : "All content"}
          </h1>
        </div>
        {kind.success && !["settings", "intro", "home"].includes(section) && (
          <Link className="btn" href={"/admin/content/" + section + "/new"}>
            Create draft
          </Link>
        )}
      </div>
      <form className="opButtons">
        <input
          aria-label="Search titles"
          name="q"
          defaultValue={search}
          placeholder="Search titles"
        />
        <button>Search</button>
      </form>
      {!result.items.length && <p>No matching records.</p>}
      {result.items
        .filter(
          (i) =>
            actor.role === "owner" ||
            !["settings", "campaign", "committee"].includes(i.kind),
        )
        .map((i) => (
          <Link
            className="deskRow"
            key={i.id}
            href={"/admin/content/" + i.kind + "/" + i.id}
          >
            <span>{modules[i.kind as Kind]}</span>
            <strong>{i.data.title}</strong>
            <small>
              {i.deleted
                ? "In bin"
                : i.live === i.version
                  ? "Published"
                  : i.live
                    ? "Draft changes"
                    : "Draft"}{" "}
              · v{i.version} ↗
            </small>
          </Link>
        ))}
      <nav className="opButtons">
        {page > 0 && <Link href={url + (page - 1)}>Previous</Link>}
        {result.more && <Link href={url + (page + 1)}>Next</Link>}
      </nav>
    </>
  );
}
