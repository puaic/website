"use client";
import { T } from "@/components/Language";
import { ImageUpload, PhotoPreview } from "./ImageUpload";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  QrCode,
  Plus,
  Download,
  Search,
} from "lucide-react";
import {
  type ManagedEvent,
  standard,
  kinds,
  hasOptions,
  localTime,
  type Participant,
} from "@/lib/registration";
import { date, type Field, type EventSession } from "@/lib/events";
import { SessionEditor } from "./SessionEditor";
import { FEE_FIELD, SESSION_FIELD, seriesCapacity } from "@/lib/event-series";
import { eventSlug } from "@/lib/event-slug";
async function call(payload: object) {
  const response = await fetch("/api/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  if (!response.ok)
    throw Error(
      (await response.json().catch(() => null))?.error ||
        "Could not complete this request.",
    );
  return response;
}
function problem(error: unknown) {
  return error instanceof Error ? error.message : "Please try again.";
}
function download(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}
export function ShareTools({ slug }: { slug: string }) {
  const [info, setInfo] = useState("");
  async function share(qr: boolean) {
    const url = location.origin + "/events/" + slug + "/register";
    try {
      if (qr) {
        const code = await import("qrcode");
        download(
          await code.toDataURL(url, { width: 768, margin: 4 }),
          slug + "-registration.png",
        );
      } else await navigator.clipboard.writeText(url);
      setInfo(qr ? "QR downloaded" : "Link copied");
    } catch {
      setInfo(url);
    }
  }
  return (
    <div className="opShare">
      <button onClick={() => share(false)}>
        <Copy size={15} /> <T>{"Copy link"}</T></button>
      <button onClick={() => share(true)}>
        <QrCode size={16} /> <T>{"QR code"}</T></button>
      <span role="status">{info}</span>
    </div>
  );
}
export function Editor({
  initial: e,
  taken = [],
  posters,
  uploadAvailable = false,
  previewOnly = false,
}: {
  initial: ManagedEvent | null;
  taken?: string[];
  uploadAvailable?: boolean;
  previewOnly?:boolean;
  posters?: { id: string; alt: string }[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(e?.title ?? "");
  const [customSlug, setCustomSlug] = useState<string | null>(null);
  const slug = e?.slug ?? customSlug ?? eventSlug(title, new Set(taken));
  const [fields, set] = useState<Field[]>((e?.form.fields || standard).filter(f=>f.id!==SESSION_FIELD&&f.id!==FEE_FIELD)),
    [saving, wait] = useState(false),
    [error, notify] = useState("");
  const [uploading, setUploading] = useState(false);
  const [sessions,setSessions]=useState<EventSession[]>(e?.options?.sessions||[]);
  const busy = saving || uploading;
  const [newPosters, setNewPosters] = useState<{ id: string; alt: string }[]>(
    [],
  );
  const [poster, setPoster] = useState(e?.options?.poster || "");
  const allPosters = [
    ...newPosters,
    ...(posters || []),
    ...(e?.options?.poster
      ? [{ id: e.options.poster, alt: e.options.alt || "Current event poster" }]
      : []),
  ];
  function patch(i: number, value: Partial<Field>) {
    set(fields.map((f, j) => (i === j ? { ...f, ...value } : f)));
  }
  function move(i: number, j: number) {
    const list = [...fields];
    list.splice(j, 0, ...list.splice(i, 1));
    set(list);
  }
  const times = [
    ["start", "Event starts"],
    ["end", "Event ends"],
    ["opens", "Registration opens"],
    ["deadline", "Registration closes"],
  ] as const;
  return (
    <form
      className="opEditor"
      onSubmit={async (ev) => {
        ev.preventDefault();
        if (busy) return;
        if(previewOnly){notify("Preview only — no event data was saved.");return;}
        wait(true);
        notify("");
        try {
          const data = Object.fromEntries(new FormData(ev.currentTarget));
          const event = {
            ...data,
            stage:
              data.stage === "removed"
                ? "archived"
                : data.stage === "completed"
                  ? "published"
                  : data.stage,
            draftVersion: e?.draftVersion || 0,
            options: posters
              ? {
                  sessions:sessions.length?sessions:undefined,
                  seriesPeriod:sessions.length?String(data.seriesPeriod||""):undefined,
                  seriesLearning:sessions.length?String(data.seriesLearning||""):undefined,
                  seriesBundleFee:sessions.length&&data.seriesBundleFee!==""?Number(data.seriesBundleFee):undefined,
                  removed: data.stage === "removed",
                  completed:
                    data.stage === "completed" ||
                    (data.stage !== "published" && !!e?.options?.completed),
                  feature: data.feature,
                  state: data.state,
                  team: !!data.team,
                  unlimited: !!data.unlimited,
                  online: !!data.online,
                  waitlist: !!data.waitlist,
                  fee: data.fee,
                  eligibility: data.eligibility,
                  poster: data.poster,
                  alt: allPosters.find((p) => p.id === data.poster)?.alt,
                }
              : undefined,
            ...Object.fromEntries(
              times.map(([k]) => [
                k,
                new Date(data[k] + ":00+06:00").toISOString(),
              ]),
            ),
            capacity: sessions.length?seriesCapacity(sessions):data.unlimited ? 2000 : Number(data.capacity),
            form: { version: e?.form.version || 0, fields },
          };
          if (
            (data.stage === "removed" ||
              data.stage === "published" ||
              data.stage === "completed" ||
              e?.stage === "published") &&
            !confirm(
              [
                String(data.title),
                "Visibility: " + data.stage,
                "Venue: " + data.venue,
                "Starts (Dhaka): " + data.start,
                "Seats: " + data.capacity,
                "Questions: " + fields.map((f) => f.label).join(", "),
                "Apply these changes to this website?",
              ].join("\n"),
            )
          ) {
            wait(false);
            return;
          }
          await call({ action: "save", event });
          if (typeof BroadcastChannel !== "undefined") {
            const channel = new BroadcastChannel("puaic-events");
            channel.postMessage("refresh");
            channel.close();
          }
          router.replace("/admin");
          router.refresh();
        } catch (err) {
          notify(problem(err));
          wait(false);
        }
      }}
    >
      <div>
        <section className="opBox">
          <h2><T>{"Event details"}</T></h2>
          <label>
            <T>{"Title"}</T><input
              name="title"
              value={title}
              onChange={(ev) => setTitle(ev.target.value)}
              minLength={2}
              maxLength={160}
              required
            />
          </label>
          <div className="opPair">
            <label>
              <T>{"URL slug"}</T><input
                name="slug"
                value={slug}
                onChange={(ev) => setCustomSlug(ev.target.value)}
                onBlur={() => {
                  if (!customSlug) setCustomSlug(null);
                }}
                readOnly={!!e}
                maxLength={90}
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                placeholder="Generated from title"
              />
            </label>
            <label>
              <T>{"Category"}</T><input
                name="category"
                defaultValue={e?.category || "Workshop"}
                maxLength={60}
                required
              />
            </label>
          </div>
          <label>
            <T>{"Public venue · never enter a meeting password"}</T><input
              name="venue"
              defaultValue={e?.venue}
              maxLength={200}
              required
            />
          </label>
          <label>
            <T>{"Event description"}</T><textarea
              name="description"
              defaultValue={e?.description}
              maxLength={5000}
              rows={5}
              required
            />
          </label>
        </section>
        {posters && <>
          <SessionEditor sessions={sessions} onChange={setSessions} posters={allPosters} uploadAvailable={uploadAvailable} onBusy={setUploading} busy={busy} onUploaded={image=>setNewPosters(list=>[image,...list])}/>
          {!!sessions.length&&<section className="opBox"><h2>Series settings</h2><label>Public programme period<input name="seriesPeriod" maxLength={140} placeholder="January–February 2027 · dates to be announced" defaultValue={e?.options?.seriesPeriod}/></label><label>Full-series fee (BDT, optional)<input name="seriesBundleFee" type="number" min={0} max={200000} defaultValue={e?.options?.seriesBundleFee}/></label><label>Learning and assessment information<textarea name="seriesLearning" rows={3} maxLength={1000} defaultValue={e?.options?.seriesLearning}/></label><p>Total places across sessions: {seriesCapacity(sessions)}. Individual limits are enforced on registration.</p></section>}
        </>}
        <section className="opBox">
          <h2><T>{"Registration form"}</T></h2>
          <p>
            Full name, email and privacy consent are required. Each save
            preserves prior responses with their original questions.
          </p>
          {fields.map((f, i) => {
            const fixed = standard.some((b) => b.id === f.id),
              locked = ["name", "email"].includes(f.id) || (sessions.length>0&&f.id==="student");
            return (
              <div key={f.id} className="opField">
                <div className="opSub">
                  <strong>
                    {i + 1}. {f.label || "New question"}
                  </strong>
                  <div className="opButtons">
                    <button
                      type="button"
                      aria-label={"Move " + f.label + " up"}
                      disabled={!i}
                      onClick={() => move(i, i - 1)}
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={"Move " + f.label + " down"}
                      disabled={i === fields.length - 1}
                      onClick={() => move(i, i + 1)}
                    >
                      <ArrowDown size={16} />
                    </button>
                    {!locked && (
                      <button
                        type="button"
                        aria-label={"Remove " + f.label}
                        onClick={() => set(fields.filter((row) => row !== f))}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
                {!fixed && (
                  <>
                    <div className="opPair">
                      <label>
                        <T>{"Question"}</T><input
                          required
                          maxLength={140}
                          value={f.label}
                          onChange={(ev) =>
                            patch(i, { label: ev.target.value })
                          }
                        />
                      </label>
                      <label>
                        <T>{"Type"}</T><select
                          value={f.kind}
                          onChange={(ev) =>
                            patch(i, {
                              kind: ev.target.value as Field["kind"],
                              options: hasOptions(ev.target.value)
                                ? []
                                : undefined,
                            })
                          }
                        >
                          {kinds.map((k) => (
                            <option key={k} value={k}><T>{k}</T></option>
                          ))}
                        </select>
                      </label>
                    </div>
                    {hasOptions(f.kind) && (
                      <label>
                        <T>{"Choices, one per line"}</T><textarea
                          required
                          value={f.options?.join("\n") || ""}
                          onChange={(ev) =>
                            patch(i, { options: ev.target.value.split("\n") })
                          }
                        />
                      </label>
                    )}
                    <label>
                      <T>{"Help text"}</T><input
                        maxLength={300}
                        value={f.description || ""}
                        onChange={(ev) =>
                          patch(i, { description: ev.target.value })
                        }
                      />
                    </label>
                  </>
                )}
                <label className="opCheck">
                  <input
                    type="checkbox"
                    checked={!!f.required||(sessions.length>0&&f.id==="student")}
                    disabled={locked}
                    onChange={(ev) => patch(i, { required: ev.target.checked })}
                  />
                  <T>{"Required"}</T></label>
              </div>
            );
          })}
          <div className="opLinks">
            {standard
              .filter((b) => !fields.some((f) => f.id === b.id))
              .map((b) => (
                <button
                  type="button"
                  key={b.id}
                  disabled={fields.length >= 24}
                  onClick={() => set([...fields, b])}
                >
                  + {b.label}
                </button>
              ))}
            <button
              type="button"
              disabled={fields.length >= 24}
              onClick={() =>
                set([
                  ...fields,
                  {
                    id: "q_" + crypto.randomUUID(),
                    kind: "text",
                    label: "",
                    required: false,
                  },
                ])
              }
            >
              <Plus size={17} /> <T>{"Add question"}</T></button>
          </div>
        </section>
      </div>
      <aside className="opBox">
        {posters && <div className="eventBannerPanel">
            <label>
              <T>{"Event banner (optional)"}</T><small><T>{"Choose or upload a banner now, or edit this event later to replace the default image."}</T></small>
              <select
                name="poster"
                value={poster}
                onChange={(e) => setPoster(e.target.value)}
              >
                <option value=""><T>{"Use default image"}</T></option>
                {allPosters
                  .filter(
                    (p, i, all) => all.findIndex((x) => x.id === p.id) === i,
                  )
                  .map((p) => (
                    <option value={p.id} key={p.id}>
                      {p.alt}
                    </option>
                  ))}
              </select>
            </label>
            {poster && <PhotoPreview src={poster} alt="Event poster" />}
            <ImageUpload
              available={uploadAvailable}
              onBusy={setUploading}
              onUploaded={(image) => {
                setNewPosters((list) => [
                  { id: image.id, alt: image.alt },
                  ...list,
                ]);
                setPoster(image.id);
              }}
            />
        </div>}
        <h2><T>{"Schedule & access"}</T></h2>
        <p><T>{"All times are in Dhaka (UTC+6)."}</T></p>
        {times.map(([key, label]) => (
          <label key={key}>
            <T>{label}</T>
            <input
              required
              type="datetime-local"
              name={key}
              defaultValue={e ? localTime(e[key]) : ""}
            />
          </label>
        ))}
        {sessions.length?<label key="series-capacity">Total session places<input name="capacity" type="number" readOnly value={seriesCapacity(sessions)}/></label>:<label key="event-capacity">Capacity · {e?.booked || 0} reserved<input type="number" name="capacity" required defaultValue={e?.capacity??50} min={Math.min(2000,Math.max(1,e?.booked||0))} max="2000"/></label>}
        <label>
          <T>{"Visibility"}</T><select
            name="stage"
            defaultValue={
              e?.options?.removed
                ? "removed"
                : e?.stage === "published" && e.options?.completed
                  ? "completed"
                  : e?.stage || "draft"
            }
          >
            <option value="draft"><T>{"Save a private draft"}</T></option>
            <option value="published"><T>{"Published"}</T></option>
            {posters && (
              <option value="completed"><T>{"Completed · close registration"}</T></option>
            )}
            <option value="archived">
              <T>{"Archived · visible, registration closed"}</T></option>
            {posters && e && (
              <option value="removed">
                <T>{"Unpublish / remove from website · keep applications"}</T></option>
            )}
          </select>
        </label>
        {e?.options?.completed && (
          <p>
            To reopen, choose Published, set registration to scheduled and
            confirm a new closing date and event schedule.
          </p>
        )}
        {e?.options?.removed && (
          <p>To restore this event, choose Published or Archived and save.</p>
        )}
        {posters && (
          <>
            <label>
              <T>{"Feature on Homepage"}</T><select
                name="feature"
                defaultValue={e?.options?.feature || "auto"}
              >
                <option value="auto"><T>{"Automatic"}</T></option>
                <option value="pin"><T>{"Pin featured event"}</T></option>
                <option value="hide"><T>{"Hide from spotlight"}</T></option>
              </select>
            </label>
            <label>
              <T>{"Event status"}</T><select
                name="state"
                defaultValue={e?.options?.state || "scheduled"}
              >
                {["scheduled", "paused", "postponed", "cancelled"].map((k) => (
                  <option key={k} value={k}><T>{k}</T></option>
                ))}
              </select>
            </label>
            <label>
              <T>{"Fee information"}</T><input
                name="fee"
                maxLength={140}
                defaultValue={e?.options?.fee}
              />
            </label>
            <label>
              <T>{"Eligibility"}</T><input
                name="eligibility"
                maxLength={140}
                defaultValue={e?.options?.eligibility}
              />
            </label>
            {(
              [
                ["online", "Online · keep meeting credentials private"],
                ["waitlist", "Allow a waitlist when full"],
                ["team", "Team slots · add a required team name question"],
                ["unlimited", "Unlimited capacity · numeric limit ignored"],
              ] as const
            ).map(([k, v]) => (
              <label className="opCheck" key={k}>
                <input
                  type="checkbox"
                  name={k}
                  defaultChecked={e?.options?.[k]} disabled={!!sessions.length&&k!=="online"}
                />
                <T>{v}</T>
              </label>
            ))}
          </>
        )}
        <button disabled={busy} className="btn" type="submit">
          {busy ? "Saving…" : "Save event"}
        </button>
        <p role="alert">{error}</p>
      </aside>
    </form>
  );
}
type Listing = { records: Participant[]; more: boolean };
export function Participants({
  event,
  canExport,
}: {
  event: ManagedEvent;
  canExport: boolean;
}) {
  const [q, setQ] = useState(""),
    [filter, choose] = useState(""),
    [query, search] = useState(""),
    [page, go] = useState(0),
    [data, set] = useState<Listing>(),
    [message, notify] = useState(""),
    [busy, wait] = useState(false),
    [batch, batchTo] = useState(0);
  const seq = useRef(0);
  const load = useCallback(async () => {
    const id = ++seq.current;
    set(undefined);
    notify("");
    try {
      const res = await call({
        action: "list",
        slug: event.slug,
        filter,
        query,
        page,
      });
      const next = await res.json();
      if (seq.current === id) set(next);
    } catch (err) {
      if (seq.current === id) notify(problem(err));
    }
  }, [event.slug, filter, query, page]);
  useEffect(() => {
    const task = setTimeout(() => void load(), 0);
    return () => {
      clearTimeout(task);
    };
  }, [load]);
  async function decide(reference: string, status: "approved" | "rejected") {
    if (
      !confirm(
        status === "rejected"
          ? "Reject this registration and release its seat?"
          : "Approve this registration?",
      )
    )
      return;
    wait(true);
    try {
      await call({ action: "decide", slug: event.slug, reference, status });
      await load();
    } catch (err) {
      notify(problem(err));
    } finally {
      wait(false);
    }
  }
  async function exportFile(format: "csv" | "xlsx") {
    wait(true);
    notify("");
    try {
      const res = await call({
        action: "list",
        slug: event.slug,
        filter,
        query,
        page: batch,
        format,
      });
      const url = URL.createObjectURL(await res.blob());
      download(url, event.slug + "-" + (batch + 1) + "." + format);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      if (res.headers.get("X-Has-More") === "true") {
        batchTo(batch + 1);
        notify(
          "More rows available. Download the next batch or reset to the first.",
        );
      } else {
        batchTo(0);
        notify("Download ready. Keep participant files private.");
      }
    } catch (err) {
      notify(problem(err));
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <div className="opSub">
        <h2>{event.title}</h2>
        {canExport && (
          <div className="opLinks">
            {batch > 0 && (
              <button onClick={() => batchTo(0)}><T>{"Reset batch"}</T></button>
            )}
            {(["xlsx", "csv"] as const).map((f) => (
              <button
                key={f}
                disabled={busy || !data?.records.length}
                onClick={() => exportFile(f)}
              >
                <Download size={16} />
                {f === "csv" ? "CSV" : "Excel"} {batch ? batch + 1 : ""}
              </button>
            ))}
          </div>
        )}
      </div>
      <form
        className="opFilter"
        onSubmit={(ev) => {
          ev.preventDefault();
          go(0);
          batchTo(0);
          search(q.trim());
        }}
      >
        <label>
          <T>{"Search registrations"}</T><input
            maxLength={120}
            type="search"
            placeholder="Name, email, student ID or reference"
            value={q}
            onChange={(ev) => setQ(ev.target.value)}
          />
        </label>
        <label>
          <T>{"Status"}</T><select
            value={filter}
            onChange={(ev) => {
              choose(ev.target.value);
              go(0);
              batchTo(0);
            }}
          >
            <option value=""><T>{"All statuses"}</T></option>
            <option>pending</option>
            <option>approved</option>
            <option>rejected</option>
          </select>
        </label>
        <button className="btn">
          <Search size={16} /> <T>{"Search"}</T></button>
      </form>
      <p role="status">
        {message ||
          (!data
            ? "Loading registrations…"
            : !data.records.length
              ? "No matching registrations."
              : "")}
      </p>
      {data?.records.map((r) => (
        <article className="opRow" key={r.reference}>
          <div>
            <small>{r.status}</small>
            <h3>{r.name}</h3>
            <p>{r.email}</p>
            <p>{r.student}</p>
          </div>
          <div>
            <strong>{date(r.submitted)}</strong>
            <p className="opRef">{r.reference}</p>
            <details>
              <summary><T>{"View answers"}</T></summary>
              {r.answers.map((a) => (
                <p key={a.id}>
                  <strong>{a.label}</strong>
                  <br />
                  {a.value}
                </p>
              ))}
            </details>
          </div>
          {r.status === "approved" && event.stage !== "archived" && (
            <button
              disabled={busy}
              onClick={() => decide(r.reference, "rejected")}
            >
              <T>{"Cancel and release seat"}</T></button>
          )}
          {r.status === "pending" && event.stage !== "archived" && (
            <div className="opLinks">
              <button
                disabled={busy}
                onClick={() => decide(r.reference, "approved")}
              >
                <T>{"Approve"}</T></button>
              <button
                disabled={busy}
                onClick={() => decide(r.reference, "rejected")}
              >
                <T>{"Reject"}</T></button>
            </div>
          )}
        </article>
      ))}
      <div className="opSub">
        <button disabled={!page || busy} onClick={() => go(page - 1)}>
          <T>{"Previous"}</T></button>
        <T>{"Page"}</T>{page + 1}
        <button disabled={!data?.more || busy} onClick={() => go(page + 1)}>
          <T>{"Next"}</T></button>
      </div>
    </>
  );
}
