import { LegacyAlumniImport } from "./LegacyAlumniImport";
import { alumniRoleLabel } from "@/lib/alumni";
import { MembershipCampaignPanel } from "./MembershipRequests";
import { T } from "@/components/Language";
import { GalleryGrid, WebsiteContent } from "./Management";
import { provider } from "@/lib/server/media";
import { loadEvent, listEvents } from "@/lib/server/store";
import { EventDetail } from "../EventDetail";
import Link from "@/components/FeedbackLink";
import { notFound, redirect } from "next/navigation";
import { modules, isRetiredContent, type Kind } from "@/lib/cms";
import {
  catalog,
  entry,
  profileDrafts,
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
import { Story, Picture } from "../Editorial";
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
  if (!doc || doc.deleted || isRetiredContent(doc.kind, doc.data.slug)) notFound();
  editable(actor, doc.kind);
  const current = await published();
  if (current.offline) return <p role="alert"><T>{"Content preview unavailable."}</T></p>;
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
          <T>{"Back to editor"}</T></Link>
      </div>
      <SiteFrame site={site}>
        {event ? (
          <EventDetail e={event} feature={doc.data} preview />
        ) : p ? (
          <ProfileView {...team} p={p} bengali={doc.data.bengali} />
        ) : doc.kind === "alumni" ? (
          <PageBody site={site} page="alumni" preview />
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
  if (extra || actor.role === "reviewer" || section === "research" || section === "history") notFound();
  if (section === "all")
    return <WebsiteContent owner={actor.role === "owner"} />;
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
    if (id !== "new" && (!doc || doc.kind !== section || isRetiredContent(doc.kind, doc.data.slug))) notFound();
    const [site, history, images, events, live, profiles] = await Promise.all([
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
      section === "committee" ? profileDrafts() : undefined,
    ]);
    if (site?.offline) return <p role="alert"><T>{"Content store unavailable"}</T></p>;
    const parent =
      section === "event"
        ? await loadEvent(doc?.data.slug || String(query.slug || ""), false)
        : null;
    if (section === "event" && !parent) notFound();
    return (
      <ContentEditor
        uploadAvailable={!!provider()}
        remove={query.remove === "1"}
        initial={
          parent
            ? { title: parent.title + " recap", slug: parent.slug }
            : undefined
        }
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
          .map((i) => ({
            id: i.id,
            label: i.data.title,
            record: profiles?.get(i.id),
          }))}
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
  if (section === "event" && query.slug) {
    const slug = String(query.slug);
    if (!(await loadEvent(slug, false))) notFound();
    const [doc] = await rows<{ id: string }>(
      db(),
      "SELECT d.id FROM cms_documents d JOIN cms_versions v ON v.doc_id=d.id AND v.revision=d.version_no WHERE d.kind='event' AND d.deleted_at IS NULL AND JSON_UNQUOTE(JSON_EXTRACT(v.payload,'$.slug'))=? LIMIT 1",
      [slug],
    );
    // Open a recap bound to the event slug without changing any saved records.
    if (doc) redirect("/admin/content/event/" + doc.id);
    redirect("/admin/content/event/new?slug=" + encodeURIComponent(slug));
  }
  if (kind.success) editable(actor, kind.data);
  const page = pageIndex(query),
    search = String(query.q || "").slice(0, 100);
  const result = await catalog(
    kind.success ? kind.data : (section as "all" | "trash"),
    search,
    page,
  );
  if (section === "campaign") {
    const site=await published();
    return <MembershipCampaignPanel items={result.items} active={site.items.filter(i=>i.kind==="campaign")} offline={site.offline} more={result.more} page={page}/>;
  }
  const source =
    query.source === "events"
      ? "events"
      : query.source === "gallery"
        ? "gallery"
        : "all";
  const url =
    "?source=" + source + "&q=" + encodeURIComponent(search) + "&page=";
  return (
    <>
      <div className="opTitle">
        <div>
          {section === "campaign" ? (
            <h2><T>{"Membership campaigns"}</T></h2>
          ) : (
            <h1>
              <T>{kind.success
                ? modules[kind.data]
                : section === "trash"
                  ? "Recycle bin"
                  : "All content"}</T>
            </h1>
          )}
        </div>
        {kind.success && !["settings", "intro", "home"].includes(section) && (
          <Link className="btn" href={"/admin/content/" + section + "/new"}>
            <T>{section === "gallery"
              ? "Add photos"
              : section === "campaign"
                ? "New campaign"
                : section === "projects" ? "Add project" : section === "people" ? "Add person" : section === "alumni" ? "Add alumni member" : "Create draft"}</T>
          </Link>
        )}
      </div>
      {section === "alumni" && <>
        {actor.role === "owner" && <LegacyAlumniImport/>}
        <section className="alumniImportBox alumniHierarchyBox"><h2><T>Alumni hierarchy</T></h2><p><T>Profiles are listed in their public role order. Edit any member to change their former role, photo, batch or display position. Lower positions appear first within each role; publish the saved draft to update the website.</T></p></section>
      </>}
      {section === "committee" && (
        <div className="opButtons">
          <Link href="/admin/content/people"><T>{"Edit names & photos"}</T></Link>
          <Link href="/admin/content/people/new"><T>{"Add person"}</T></Link>
        </div>
      )}
      {section === "projects" && (
        <Link
          className="textLink"
          href={"/admin/content/intro/intro-" + section}
        >
          <T>{"Edit page introduction"}</T></Link>
      )}
      {section !== "campaign" && (
        <form className="opButtons">
          <input
            aria-label="Search titles"
            name="q"
            defaultValue={search}
            placeholder="Search titles"
          />
          {section === "gallery" && (
            <select name="source" aria-label="Album type" defaultValue={source}>
              <option value="all"><T>{"All albums"}</T></option>
              <option value="gallery"><T>{"Standalone albums"}</T></option>
              <option value="events"><T>{"Event albums"}</T></option>
            </select>
          )}
          <button><T>{"Search"}</T></button>
        </form>
      )}
      {!result.items.length && section !== "gallery" && (
        <p><T>{"No matching records."}</T></p>
      )}
      {section === "gallery" ? (
        <GalleryGrid
          items={source === "events" ? [] : result.items}
          page={page}
          url={url}
          recaps={source !== "gallery"}
          search={search}
        />
      ) : (
        <div className="adminRecordGrid">{result.items
          .filter(
            (i) =>
              !isRetiredContent(i.kind, i.data.slug) &&
              (section === "trash" || i.kind !== "news") &&
              !(i.kind === "intro" && i.data.slug === "news") &&
              (actor.role === "owner" ||
                !["settings", "campaign", "committee"].includes(i.kind)),
          )
          .map((i) => (
            <article className="adminRecordCard" key={i.id}>
              <small className="adminRecordKind"><T>{modules[i.kind as Kind]}</T></small>
              {i.kind === "alumni" && i.data.image && <div className="adminAlumniThumbnail"><Picture src={i.data.image} alt={i.data.alt || i.data.title} focus={i.data.focus} sizes="90px"/></div>}
              <h3>{i.data.title}</h3>
              {i.kind === "alumni" && <><p><T>{i.data.designation?"Former "+i.data.designation:alumniRoleLabel(i.data.category)}</T>{i.data.highlight ? " · Batch " + i.data.highlight : ""}</p><small className="adminRecordKind"><T>Display order</T>: {i.data.alumniOrder??100} · <T>Within role</T></small></>}
              <div>
                <div className="opButtons">
                  <Link className="btn" href={"/admin/content/" + i.kind + "/" + i.id}>
                    <T>{"Edit"}</T></Link>
                  {!i.deleted &&
                    !["home", "settings", "intro"].includes(i.kind) && (
                      <Link
                        href={
                          "/admin/content/" + i.kind + "/" + i.id + "?remove=1"
                        }
                      >
                        <T>{"Remove"}</T></Link>
                    )}
                </div>
                <small className="adminRecordStatus">
                  <T>{i.deleted
                    ? "In bin"
                    : i.live === i.version
                      ? "Published"
                      : i.live
                        ? "Draft changes"
                        : "Draft"}</T>
                </small>
              </div>
            </article>
          ))}</div>
      )}
      <nav className="opButtons">
        {page > 0 && <Link href={url + (page - 1)}><T>{"Previous"}</T></Link>}
        {result.more && (section !== "gallery" || source !== "events") && (
          <Link href={url + (page + 1)}><T>{"Next"}</T></Link>
        )}
      </nav>
    </>
  );
}
