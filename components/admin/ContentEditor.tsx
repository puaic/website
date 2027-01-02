"use client";
import { PortraitControls } from "./PortraitControls";
import { alumniRoles } from "@/lib/alumni";
import { T } from "@/components/Language";
import { moveAppointment } from "@/lib/committee-order";
import Link from "@/components/FeedbackLink";
import { PhotoPreview, type UploadedImage } from "./ImageUpload";
import { PersonPhoto } from "./PersonPhoto";
import { ImageUpload } from "./ImageUpload";
import { RichField } from "./RichField";
import { SpotlightSettings } from "./SpotlightSettings";
import { clubStatistics } from "@/lib/club-stats";
import { communityStatistics } from "@/lib/community-stats";
import type { ClubEvent } from "@/lib/events";
import { useState, useTransition } from "react";
import {
  type Entry,
  type Kind,
  type Content,
  type Block,
  modules,
  publicPath,
  publicSections,
  bilingualFields,
} from "@/lib/cms";
import { eventSlug } from "@/lib/event-slug";
import { localTime } from "@/lib/registration";
import { identity } from "@/lib/roster";
import { groups } from "@/lib/people";
import { ProfileCard } from "../Directory";
import { useRouter } from "next/navigation";
const fields: Partial<Record<Kind, (keyof Content)[]>> = {
  home: [
    "subtitle",
    "highlight",
    "category",
    "summary",
    "url",
    "action",
    "destination",
    "secondary",
  ],
  settings: ["email", "phone", "address", "footer"],
  intro: ["summary", "body"],
  committee: [],
  gallery: ["category", "summary"],
  event: ["summary", "body", "achievements"],
  campaign: ["summary", "questions", "start", "end"],
  alumni: ["highlight", "designation", "focus"],
  people: [
    "bengali",
    "department",
    "institution",
    "designation",
    "subtitle",
    "highlight",
    "body",
    "email",
    "skills",
    "interests",
    "achievements",
    "linkedin",
    "github",
    "url",
    "focus",
  ],
};
const labels: Partial<Record<keyof Content, string>> = {
  body: "Body or biography",
  url: "Link",
  action: "Link text",
  destination: "Second link",
  secondary: "Second link text",
  summary: "Summary",
  focus: "Image focal point (50% 35%)",
  email: "Public email",
  start: "Visible from · Dhaka",
  end: "Visible until · Dhaka",
  questions: "Application questions · one per line",
  menu: "More menu · comma separated",
  bengali: "Name in Bengali",
  github: "GitHub",
  linkedin: "LinkedIn",
};
type Option = { id: string; label: string };
export function ContentEditor({
  kind,
  item,
  live,
  history,
  people,
  assets,
  events,
  initial,
  remove = false,
  previewOnly = false,
  uploadAvailable = false,
}: {
  uploadAvailable?: boolean;
  remove?: boolean;
  previewOnly?: boolean;
  initial?: Content;
  events: ClubEvent[];
  kind: Kind;
  item?: Entry;
  live?: Content;
  history: { revision: number; date: string }[];
  people: (Option & { record?: Entry })[];
  assets: Option[];
}) {
  const [d, set] = useState<Content>(
    item?.data ||
      initial || {
        title: "",
        slug: "",
        ...(kind === "people" ? { category: "student" } : kind === "alumni" ? {category:"member", alumniOrder:100} : {}),
      },
  );
  const [refreshing, startRefresh] = useTransition();
  const [manual, touch] = useState(!!item || kind === "event"),
    [sending, wait] = useState(false),
    [error, report] = useState(""),
    [review, show] = useState(
      remove && item && !["home", "settings", "intro"].includes(kind)
        ? "trash"
        : "",
    );
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState<Option[]>([]);
  const busy = sending || refreshing || uploading;
  const router = useRouter();
  const dirty = !item || JSON.stringify(d) !== JSON.stringify(item.data);
  const fixed = ["home", "settings", "intro"].includes(kind);
  const blocks = d.blocks || [],
    assignments = d.assignments || [];
  const patch = (part: Partial<Content>) => {
    set({ ...d, ...part });
    show("");
  };
  async function send(action: string, revision?: number) {
    if (previewOnly) return;
    wait(true);
    report("");
    try {
      const r = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          revision,
          kind,
          id: item?.id,
          version: item?.version || 0,
          data: action === "save" ? d : undefined,
        }),
      });
      const data = await r.json();
      if (!r.ok) {
        report(data.error || "Unable to save.");
        return;
      }
      startRefresh(() => {
        if (item?.id === data.id) router.refresh();
        else router.replace("/admin/content/" + kind + "/" + data.id);
      });
      show("");
    } catch {
      report("Connection lost. Reload to check the saved version.");
    } finally {
      wait(false);
    }
  }
  const update = (i: number, change: Partial<Block>) =>
    patch({
      blocks: blocks.map((b, j) => (i === j ? { ...b, ...change } : b)),
    });
  const album = kind === "gallery" || kind === "event";
  function addPhotos(items: UploadedImage[]) {
    const used = new Set([
      d.image,
      ...blocks.filter((b) => b.kind === "image").map((b) => b.value),
    ]);
    const fresh = items.filter((i) => !used.has(i.id) && used.add(i.id));
    const cover = d.image ? undefined : fresh.shift();
    const remaining = 50 - blocks.length;
    report(
      fresh.length > remaining
        ? "Album full. Extra images remain in the library."
        : "",
    );
    patch({
      ...(cover ? { image: cover.id, alt: cover.alt, caption: "" } : {}),
      blocks: [
        ...blocks,
        ...fresh
          .slice(0, remaining)
          .map((i) => ({ kind: "image" as const, text: i.alt, value: i.id })),
      ],
    });
  }
  const picker = (
    value: string,
    onChange: (s: string, alt?: string) => void,
  ) => (
    <div>
      {value && <PhotoPreview src={value} alt="Selected photo" />}
      <select
        aria-label="Saved image"
        value={value}
        onChange={(e) => {
          if (
            !value ||
            e.target.value ||
            confirm(
              "Remove this photo from the draft? The original file will be kept.",
            )
          )
            onChange(e.target.value);
        }}
      >
        <option value=""><T>{"No image"}</T></option>
        {value && ![...uploaded, ...assets].some((a) => a.id === value) && (
          <option value={value}><T>{"Current saved image"}</T></option>
        )}
        {[...uploaded, ...assets]
          .filter((a, i, all) => all.findIndex((x) => x.id === a.id) === i)
          .map((a) => (
            <option key={a.id} value={a.id}>
              {a.label}
            </option>
          ))}
      </select>
      <ImageUpload
        available={uploadAvailable}
        onBusy={setUploading}
        onUploaded={(image) => {
          setUploaded((list) => [{ id: image.id, label: image.alt }, ...list]);
          onChange(image.id, image.alt);
        }}
      />
    </div>
  );
  const list = (fields[kind] || [
    "summary",
    "category",
    "body",
    "tags",
    "url",
    "action",
    "github",
    "start",
    "end",
  ]) as (keyof Content)[];
  const heading =
    kind === "people" || kind === "alumni"
      ? "Full name"
      : kind === "committee"
        ? "Committee session"
        : "Title";
  const parts =
    d.sections
      ?.split(",")
      .map((v) => v.trim())
      .filter(k => publicSections.includes(k)) || ["about","events","membership"];
  const before = live || ({} as Content);
  return (
    <div className="deskEdit" data-kind={kind}>
      <div>
        <p className="eyebrow">
          {modules[kind]} · {item ? "Revision " + item.version : "New draft"}
        </p>
        <h1>{d.title || (kind === "gallery" ? "Add photos" : "Untitled")}</h1>
        {kind === "settings" && (
          <Link className="textLink" href="/admin/content/intro/intro-contact">
            <T>{"Edit Contact page introduction"}</T></Link>
        )}
        {kind === "people" && d.title && (
          <div className="profileSample">
            <h2><T>{"Member card preview"}</T></h2>
            <ProfileCard
              person={identity({ kind, id: item?.id || "new", data: d })}
            />
          </div>
        )}
        {kind==="home"&&<nav className="editorJump" aria-label="Homepage sections"><a href="#home-statistics"><T>Homepage statistics</T></a><a href="#community-statistics"><T>About community statistics</T></a><a href="#homepage-order"><T>Homepage order</T></a></nav>}
        <fieldset disabled={busy || item?.deleted} className="deskFields">
          {(kind==="alumni"||kind==="people")&&<h2 className="editorIdentityHeading"><T>Profile details</T></h2>}
          <label>
            <T>{heading}</T>
            <input
              value={d.title}
              onChange={(e) =>
                patch({
                  title: e.target.value,
                  ...(!manual
                    ? { slug: eventSlug(e.target.value, new Set()) }
                    : {}),
                })
              }
            />
          </label>
          <details className="adminAdvanced"><summary><T>Page address (advanced)</T></summary>
          <label>
            <T>{"URL slug"}</T><input
              disabled={
                (!!item && (fixed || kind === "committee")) || kind === "event"
              }
              value={d.slug}
              onChange={(e) => {
                touch(true);
                patch({ slug: e.target.value });
              }}
            />
          </label>
          </details>
          {!["committee"].includes(kind) && (
            <details>
              <summary>বাংলা content (optional)</summary>
              <p>Write natural Bangla for the public page. English stays unchanged. Empty fields use the existing translation or English when unavailable.</p>
              {bilingualFields.filter(field => field === "title" || Boolean(d[field])).map(field => (
                <label key={field}>বাংলা {field}
                  <textarea rows={field === "body" || field === "summary" ? 4 : 2}
                    value={d.bn?.[field] || ""}
                    onChange={e => patch({bn: {...d.bn, [field]: e.target.value}})} />
                </label>
              ))}
            </details>
          )}
          {kind === "people" && (
            <label>
              <T>{"Profile type"}</T><select
                value={d.category}
                onChange={(e) => patch({ category: e.target.value })}
              >
                <option value="student"><T>{"Student"}</T></option>
                <option value="faculty"><T>{"Faculty"}</T></option>
              </select>
            </label>
          )}
          {kind === "alumni" && <>
            <label><T>Former role</T><select value={d.category || "member"} onChange={e=>patch({category:e.target.value})}>{alumniRoles.map(([key,,label])=><option key={key} value={key}><T>{label}</T></option>)}</select></label>
            <label><T>Display order within role</T><input type="number" min={0} max={9999} value={d.alumniOrder ?? 100} onChange={e=>patch({alumniOrder:Number(e.target.value)})}/></label>
            <p><T>Lower numbers appear first; role groups always follow the alumni hierarchy.</T></p>{d.category==="president"&&<label><span><input type="checkbox" checked={!!d.featured} onChange={e=>patch({featured:e.target.checked})}/> <T>Special crown</T></span></label>}
          </>}
          {list.map((k) => {
            const date = k === "start" || k === "end",
              value = String(d[k] || "");
            if (k === "focus") {
              if (kind === "alumni" || kind === "people") return null;
              const focus = (value || "50% 35%")
                .split(" ")
                .map((v) => parseInt(v, 10));
              return (
                <div key={k}>
                  {["Horizontal", "Vertical"].map((axis, n) => (
                    <label key={axis}>
                      {axis} focus · {focus[n]}%
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={focus[n]}
                        onChange={(e) =>
                          patch({
                            focus: focus
                              .map(
                                (v, i) => (i === n ? e.target.value : v) + "%",
                              )
                              .join(" "),
                          })
                        }
                      />
                    </label>
                  ))}
                </div>
              );
            }
            return (
              <label key={k}>
                <T>{kind === "people" && k === "subtitle"
                  ? "Academic program"
                  : (kind === "people" || kind === "alumni") && k === "highlight"
                    ? "Batch"
                    : kind === "alumni" && k === "designation" ? "Additional role or detail (optional)"
                    : kind === "event" && k === "summary"
                      ? "Completion summary"
                      : kind === "event" && k === "body"
                        ? "Highlights"
                        : labels[k] || k[0].toUpperCase() + k.slice(1)}</T>
                {k === "body" ? (
                  <RichField
                    value={value}
                    onChange={(body) => patch({ body })}
                  />
                ) : ["summary", "body", "questions", "achievements"].includes(
                    k,
                  ) ? (
                  <textarea
                    rows={5}
                    value={value}
                    onChange={(e) => patch({ [k]: e.target.value })}
                  />
                ) : (
                  <input
                    type={
                      date ? "datetime-local" : k === "email" ? "email" : "text"
                    }
                    value={date ? localTime(value) : value}
                    onChange={(e) =>
                      patch({
                        [k]:
                          date && e.target.value
                            ? new Date(e.target.value + "+06:00").toISOString()
                            : e.target.value || undefined,
                      })
                    }
                  />
                )}
              </label>
            );
          })}
          {kind === "settings" && (
            <label>
              <input
                type="checkbox"
                checked={!!d.maintenance}
                onChange={(e) => patch({ maintenance: e.target.checked })}
              />{" "}
              Maintenance mode · hides public pages
            </label>
          )}
          {kind === "home" && (
            <>
              <details className="adminAdvanced"><summary><T>Registration cards settings</T></summary>
              <SpotlightSettings
                value={d.spotlight}
                events={events}
                onChange={(spotlight) => patch({ spotlight })}
              />
              </details>
              <section className="opBox" id="home-statistics">
                <h2><T>Homepage statistics</T></h2>
                <p><T>Use club-reported totals, including historical activities. Save the draft and publish to update the public counters.</T></p>
                <label><span><input type="checkbox" checked={clubStatistics(d.clubStats).enabled} onChange={e=>patch({clubStats:{...clubStatistics(d.clubStats),enabled:e.target.checked}})}/>{" "}<T>Show statistics</T></span></label>
                {([["committee","Committee members"],["members","Registered members"],["events","Events held"]] as const).map(([key,label])=><label key={key}><T>{label}</T><input type="number" min={0} max={1000000} step={1} required value={clubStatistics(d.clubStats)[key]} onChange={e=>patch({clubStats:{...clubStatistics(d.clubStats),[key]:Number(e.target.value)}})}/></label>)}
                {([["membersPlus","Show + after registered members"],["eventsPlus","Show + after events held"]] as const).map(([key,label])=><label key={key}><span><input type="checkbox" checked={clubStatistics(d.clubStats)[key]} onChange={e=>patch({clubStats:{...clubStatistics(d.clubStats),[key]:e.target.checked}})}/>{" "}<T>{label}</T></span></label>)}
              </section>
              <section className="opBox" id="community-statistics">
                <h2><T>About community statistics</T></h2>
                <p><T>Committee and registered member numbers are shared with Homepage statistics. Leave rankings empty until confirmed.</T></p>
                {([["founded","Official establishment",1900,2100],["followers","Community followers",0,100000000],["globalRank","Global ranking",1,100000000],["nationalRank","National ranking",1,100000000]] as const).map(([key,label,min,max])=><label key={key}><T>{label}</T><input type="number" min={min} max={max} step={1} required={key==="followers"} value={communityStatistics(d.communityStats)[key]??""} onChange={e=>patch({communityStats:{...communityStatistics(d.communityStats),[key]:e.target.value==="" && key!=="followers"?null:Number(e.target.value)}})}/></label>)}
                {([["globalCompetition","Global competition name","globalRank"],["nationalCompetition","National competition name","nationalRank"]] as const).map(([key,label,rank])=><label key={key}><T>{label}</T><input value={communityStatistics(d.communityStats)[key]} maxLength={240} required={communityStatistics(d.communityStats)[rank]!==null} onChange={e=>patch({communityStats:{...communityStatistics(d.communityStats),[key]:e.target.value}})}/></label>)}
              </section>
              <section className="opBox homeSectionManager" id="homepage-order">
                <h2><T>Homepage order</T></h2>
                <p><T>Show, hide or move homepage sections. Your content is preserved.</T></p>
                {parts.map((section,i)=><div className="homepageSectionRow" key={section}>
                  <strong><T>{section.charAt(0).toUpperCase()+section.slice(1)}</T></strong>
                  <div className="opButtons">
                    <button disabled={!i} type="button" onClick={()=>patch({sections:move(parts,i,i-1).join(", ")})}><T>Move up</T></button>
                    <button disabled={i===parts.length-1} type="button" onClick={()=>patch({sections:move(parts,i,i+1).join(", ")})}><T>Move down</T></button>
                    <button type="button" onClick={()=>patch({sections:parts.filter(v=>v!==section).join(", ")})}><T>Hide</T></button>
                  </div>
                </div>)}
                <div className="adminHiddenSections">
                  {publicSections.filter(p=>!parts.includes(p)).map(p=><button type="button" key={p} onClick={()=>patch({sections:[...parts,p].join(", ")})}>+ <T>Show</T> <T>{p.charAt(0).toUpperCase()+p.slice(1)}</T></button>)}
                </div>
              </section>
            </>
          )}
          {kind === "committee" && (
            <>
              <p>
                Activation replaces the current session. Previous appointments
                stay in the archive.
              </p>
              <div className="opButtons">
                <Link href="/admin/content/people"><T>{"Manage profiles"}</T></Link>
                <Link href="/admin/content/people/new"><T>{"Add person"}</T></Link>
              </div>
              {assignments.map((a, i) => {
                const update = (change: Partial<typeof a>) =>
                  patch({
                    assignments: assignments.map((r, j) =>
                      j === i ? { ...r, ...change } : r,
                    ),
                  });
                return (
                  <div className="opBox" key={i}>
                    <label>
                      <T>{"Person"}</T><select
                        value={a.personId}
                        onChange={(e) => update({ personId: e.target.value })}
                      >
                        <option value=""><T>{"Choose a published person"}</T></option>
                        {people.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <T>{"Group"}</T><select
                        value={a.group}
                        onChange={(e) => update({ group: e.target.value })}
                      >
                        {groups.map((g) => (
                          <option key={g}>{g}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <T>{"Position"}</T><input
                        value={a.role}
                        onChange={(e) => update({ role: e.target.value })}
                      />
                    </label>
                    <label>
                      <T>{"Display order"}</T><input
                        type="number"
                        value={a.order}
                        onChange={(e) =>
                          update({ order: Number(e.target.value) })
                        }
                      />
                    </label>
                    {people.find((p) => p.id === a.personId)?.record && (
                      <PersonPhoto
                        key={a.personId}
                        person={
                          people.find((p) => p.id === a.personId)!.record!
                        }
                        available={uploadAvailable}
                        onBusy={setUploading}
                      />
                    )}
                    <div className="opButtons">
                      {(["Up", "Down"] as const).map((label) => {
                        const group = assignments
                          .map((r, index) => ({ ...r, index }))
                          .filter((r) => r.group === a.group)
                          .sort(
                            (x, y) => x.order - y.order || x.index - y.index,
                          );
                        const at = group.findIndex((r) => r.index === i);
                        const target = at + (label === "Up" ? -1 : 1);
                        return (
                          <button
                            key={label}
                            aria-label={
                              label +
                              " " +
                              (people.find((p) => p.id === a.personId)?.label ||
                                "appointment") +
                              " in " +
                              a.group
                            }
                            disabled={target < 0 || target >= group.length}
                            onClick={() => {
                              patch({
                                assignments: moveAppointment(
                                  assignments,
                                  i,
                                  label === "Up" ? -1 : 1,
                                ),
                              });
                            }}
                          >
                            {label}
                          </button>
                        );
                      })}
                      <Link href={"/admin/content/people/" + a.personId}>
                        <T>{"Edit name & photo"}</T></Link>
                    </div>
                    <button
                      onClick={() =>
                        patch({
                          assignments: assignments.filter((_, j) => j !== i),
                        })
                      }
                    >
                      <T>{"Remove assignment"}</T></button>
                  </div>
                );
              })}
              <button
                onClick={() =>
                  patch({
                    assignments: [
                      ...assignments,
                      {
                        personId: "",
                        group: groups[3],
                        role: "",
                        order: assignments.length + 1,
                      },
                    ],
                  })
                }
              >
                <T>{"+ Add appointment"}</T></button>
            </>
          )}
          {!["committee", "settings", "campaign", "home"].includes(kind) && (
            <>
              <div className={kind==="alumni"||kind==="people"?"editorPhotoSection":undefined}>
                {(kind==="alumni"||kind==="people")&&<h2><T>Portrait & framing</T></h2>}
                <span><T>{kind === "intro" && d.slug === "about" ? "About page photo" : album ? "Album cover" : "Image"}</T></span>
                {kind === "intro" && d.slug === "about" && <p>Choose or upload a club photo, then save and publish. This image appears at the top of About. If left empty, the first published gallery photo is used.</p>}
                {picker(d.image || "", (image, alt) =>
                  patch({ image, ...(alt ? { alt } : {}), ...(["people","alumni"].includes(kind)&&image!==d.image?{photoZoom:100,photoPanX:0,photoPanY:0,focus:"50% 35%"}:{}) }),
                )}
                {d.image && (kind==="people"||kind==="alumni") && <PortraitControls kind={kind} data={d} onChange={patch}/>}
              </div>
              {d.image && (
                <button
                  type="button"
                  onClick={() => {
                    if (
                      confirm(
                        "Remove this photo from the draft? The original file will be kept.",
                      )
                    )
                      patch({ image: "", alt: "", caption: "" });
                  }}
                >
                  <T>{"Remove photo"}</T></button>
              )}
              <label>
                <T>{"Image description"}</T><input
                  value={d.alt || ""}
                  onChange={(e) => patch({ alt: e.target.value })}
                />
              </label>
            </>
          )}
          {!fixed && kind !== "people" && kind !== "committee" && kind !== "alumni" && (
            <label>
              <input
                type="checkbox"
                checked={!!d.featured}
                onChange={(e) => patch({ featured: e.target.checked })}
              />{" "}
              <T>{kind === "pages" ? "Show in footer" : "Feature first"}</T>
            </label>
          )}
          {!["settings", "people", "committee", "campaign", "alumni"].includes(kind) && (
            <>
              {album ? (
                <>
                  <h2><T>{"Album photos"}</T></h2>
                  {d.image && (
                    <label>
                      <T>{"Cover caption"}</T><input
                        maxLength={240}
                        value={d.caption || ""}
                        onChange={(e) => patch({ caption: e.target.value })}
                      />
                    </label>
                  )}
                  <ImageUpload
                    available={uploadAvailable}
                    onBusy={setUploading}
                    onUploaded={(i) => addPhotos([i])}
                    onBatch={addPhotos}
                  />
                  <small>
                    Drag photos or use Up and Down. Removing a photo here keeps
                    the original in the library.
                  </small>
                </>
              ) : (
                <h2><T>{"Content blocks"}</T></h2>
              )}
              <div className={album ? "albumEditor" : "deskFields"}>
                {blocks.map((b, i) => (
                  <section
                    className="opBox"
                    key={i}
                    draggable={album && b.kind === "image"}
                    onDragStart={(e) =>
                      e.dataTransfer.setData(
                        "application/x-puaic-order",
                        String(i),
                      )
                    }
                    onDragOver={(e) => {
                      if (album) e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const from = e.dataTransfer.getData(
                        "application/x-puaic-order",
                      );
                      if (
                        !busy &&
                        album &&
                        /^\d+$/.test(from) &&
                        Number(from) < blocks.length
                      )
                        patch({ blocks: move(blocks, Number(from), i) });
                    }}
                  >
                    <label>
                      <T>{"Block"}</T>{i + 1}
                      <select
                        value={b.kind}
                        onChange={(e) => {
                          if (
                            b.kind === "image" &&
                            b.value &&
                            !confirm(
                              "Replace this image block? The original file will be kept.",
                            )
                          )
                            return;
                          update(i, {
                            kind: e.target.value as Block["kind"],
                            value: "",
                          });
                        }}
                      >
                        {[
                          "paragraph",
                          "heading",
                          "faq",
                          "list",
                          "link",
                          "image",
                        ].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {b.kind === "image"
                        ? "Image description"
                        : b.kind === "faq"
                          ? "Question"
                          : "Text"}
                      {b.kind === "paragraph" ? (
                        <RichField
                          value={b.text}
                          onChange={(text) => update(i, { text })}
                        />
                      ) : (
                        <textarea
                          value={b.text}
                          onChange={(e) => update(i, { text: e.target.value })}
                        />
                      )}
                    </label>
                    {b.kind === "image" ? (
                      <div>
                        {album && (
                          <>
                            <label>
                              <T>{"Caption"}</T><input
                                maxLength={240}
                                value={b.caption || ""}
                                onChange={(e) =>
                                  update(i, { caption: e.target.value })
                                }
                              />
                            </label>
                            {b.value && (
                              <button
                                type="button"
                                onClick={() =>
                                  patch({
                                    image: b.value,
                                    alt: b.text,
                                    caption: b.caption || "",
                                    blocks: d.image
                                      ? blocks.map((v, j) =>
                                          i === j
                                            ? {
                                                kind: "image",
                                                text: d.alt || "",
                                                value: d.image!,
                                                caption: d.caption || "",
                                              }
                                            : v,
                                        )
                                      : blocks.filter((_, j) => i !== j),
                                  })
                                }
                              >
                                <T>{"Set as cover"}</T></button>
                            )}
                          </>
                        )}
                        {picker(b.value, (value, text) =>
                          update(i, { value, ...(text ? { text } : {}) }),
                        )}
                      </div>
                    ) : (
                      ["link", "faq"].includes(b.kind) && (
                        <label>
                          {b.kind === "link" ? "URL" : "Answer"}
                          <textarea
                            value={b.value}
                            onChange={(e) =>
                              update(i, { value: e.target.value })
                            }
                          />
                        </label>
                      )
                    )}
                    <div className="opButtons">
                      <button
                        disabled={!i}
                        onClick={() =>
                          patch({ blocks: move(blocks, i, i - 1) })
                        }
                      >
                        <T>{"Up"}</T></button>
                      <button
                        disabled={i === blocks.length - 1}
                        onClick={() =>
                          patch({ blocks: move(blocks, i, i + 1) })
                        }
                      >
                        <T>{"Down"}</T></button>
                      <button onClick={() => patch({ blocks: [...blocks, b] })}>
                        <T>{"Duplicate"}</T></button>
                      <button
                        onClick={() =>
                          (b.kind !== "image" ||
                            confirm(
                              "Remove this photo from the draft? The original file will be kept.",
                            )) &&
                          patch({ blocks: blocks.filter((_, j) => j !== i) })
                        }
                      >
                        <T>{"Remove"}</T></button>
                    </div>
                  </section>
                ))}
              </div>
              <button
                onClick={() =>
                  patch({
                    blocks: [
                      ...blocks,
                      { kind: "paragraph", text: "", value: "" },
                    ],
                  })
                }
              >
                <T>{"+ Add block"}</T></button>
            </>
          )}
        </fieldset>
      </div>
      <aside className="deskRail">
        <h2><T>{"Publication"}</T></h2>
        <p>
          {item?.deleted
            ? "In recycle bin"
            : dirty
              ? "Unsaved changes"
              : item?.live === item?.version
                ? "Published"
                : "Draft"}{" "}
          · {publicPath(kind, d.slug)}
        </p>
        {busy && (
          <p role="status">
            {uploading ? "Uploading photos…" : "Saving changes…"}
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="opButtons">
          {!item?.deleted && (
            <button
              className="btn"
              disabled={previewOnly || busy || !dirty}
              onClick={() => send("save")}
            >
              <T>{"Save draft"}</T></button>
          )}
          {item && !dirty && !item.deleted && (
            <>
              <a
                className="btn secondary"
                target="_blank"
                rel="noreferrer"
                href={"/admin/preview/" + item.id}
              >
                <T>{"Preview ↗"}</T></a>
              {kind !== "committee" && (
                <button
                  disabled={busy || item.live === item.version}
                  onClick={() => show("publish")}
                >
                  <T>{"Publish"}</T></button>
              )}
              {kind === "committee" && (
                <button onClick={() => show("activate")}>
                  <T>{"Publish committee"}</T></button>
              )}
              {!fixed && (
                <>
                  {item.live && (
                    <button onClick={() => show("withdraw")}><T>{"Unpublish"}</T></button>
                  )}
                  <button onClick={() => show("trash")}><T>{"Remove"}</T></button>
                </>
              )}
            </>
          )}
        </div>
        {review && (
          <section className="deskReview">
            <h3><T>{"Confirm"}</T>{" "}{review}</h3>
            <p>
              {review === "activate"
                ? "This will switch the active committee."
                : review === "trash" || review === "withdraw"
                  ? "This item will disappear from public pages and links."
                  : "These changes will be visible on this environment’s public website."}
            </p>
            {Object.keys({ ...before, ...d }).map((k) => {
              const key = k as keyof Content;
              return JSON.stringify(before[key]) !== JSON.stringify(d[key]) ? (
                <details key={key}>
                  <summary>{k}</summary>
                  <p>Before · {JSON.stringify(before[key]) || "—"}</p>
                  <p>After · {JSON.stringify(d[key]) || "—"}</p>
                </details>
              ) : null;
            })}
            <button disabled={busy} onClick={() => send(review)}>
              <T>{"Confirm"}</T>{" "}{review}
            </button>{" "}
            <button onClick={() => show("")}><T>{"Cancel"}</T></button>
          </section>
        )}
        <details className="adminAdvanced"><summary><T>Version history</T></summary>
        {history.map((v) => (
          <div key={v.revision}>
            <p>
              v{v.revision} · {v.date}
            </p>
            <button
              disabled={busy || dirty}
              onClick={() => {
                if (confirm("Restore this revision to a new draft?"))
                  send("restore", v.revision);
              }}
            >
              <T>{"Restore as draft"}</T></button>
          </div>
        ))}
        </details>
      </aside>
    </div>
  );
}
function move<T>(items: T[], from: number, to: number) {
  const copy = [...items];
  copy.splice(to, 0, ...copy.splice(from, 1));
  return copy;
}
