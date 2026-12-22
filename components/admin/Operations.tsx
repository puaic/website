"use client";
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
import { date, type Field } from "@/lib/events";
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
        <Copy size={15} /> Copy link
      </button>
      <button onClick={() => share(true)}>
        <QrCode size={16} /> QR code
      </button>
      <span role="status">{info}</span>
    </div>
  );
}
export function Editor({
  initial: e,
  taken = [],
  posters,
  uploadAvailable = false,
}: {
  initial: ManagedEvent | null;
  taken?: string[];
  uploadAvailable?: boolean;
  posters?: { id: string; alt: string }[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(e?.title ?? "");
  const [customSlug, setCustomSlug] = useState<string | null>(null);
  const slug = e?.slug ?? customSlug ?? eventSlug(title, new Set(taken));
  const [fields, set] = useState<Field[]>(e?.form.fields || standard),
    [saving, wait] = useState(false),
    [error, notify] = useState("");
  const [uploading, setUploading] = useState(false);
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
            capacity: data.unlimited ? 2000 : Number(data.capacity),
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
          <h2>Event details</h2>
          <label>
            Title
            <input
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
              URL slug
              <input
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
              Category
              <input
                name="category"
                defaultValue={e?.category || "Workshop"}
                maxLength={60}
                required
              />
            </label>
          </div>
          <label>
            Public venue · never enter a meeting password
            <input
              name="venue"
              defaultValue={e?.venue}
              maxLength={200}
              required
            />
          </label>
          <label>
            Event description
            <textarea
              name="description"
              defaultValue={e?.description}
              maxLength={5000}
              rows={5}
              required
            />
          </label>
        </section>
        <section className="opBox">
          <h2>Registration form</h2>
          <p>
            Full name, email and privacy consent are required. Each save
            preserves prior responses with their original questions.
          </p>
          {fields.map((f, i) => {
            const fixed = standard.some((b) => b.id === f.id),
              locked = ["name", "email"].includes(f.id);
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
                        Question
                        <input
                          required
                          maxLength={140}
                          value={f.label}
                          onChange={(ev) =>
                            patch(i, { label: ev.target.value })
                          }
                        />
                      </label>
                      <label>
                        Type
                        <select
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
                            <option key={k}>{k}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    {hasOptions(f.kind) && (
                      <label>
                        Choices, one per line
                        <textarea
                          required
                          value={f.options?.join("\n") || ""}
                          onChange={(ev) =>
                            patch(i, { options: ev.target.value.split("\n") })
                          }
                        />
                      </label>
                    )}
                    <label>
                      Help text
                      <input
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
                    checked={!!f.required}
                    disabled={locked}
                    onChange={(ev) => patch(i, { required: ev.target.checked })}
                  />
                  Required
                </label>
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
              <Plus size={17} /> Add question
            </button>
          </div>
        </section>
      </div>
      <aside className="opBox">
        <h2>Schedule & access</h2>
        <p>All times are in Dhaka (UTC+6).</p>
        {times.map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              required
              type="datetime-local"
              name={key}
              defaultValue={e ? localTime(e[key]) : ""}
            />
          </label>
        ))}
        <label>
          Capacity · {e?.booked || 0} reserved
          <input
            type="number"
            name="capacity"
            required
            defaultValue={e?.capacity ?? 50}
            min={Math.min(2000, Math.max(1, e?.booked || 0))}
            max={2000}
          />
        </label>
        <label>
          Visibility
          <select
            name="stage"
            defaultValue={
              e?.options?.removed
                ? "removed"
                : e?.stage === "published" && e.options?.completed
                  ? "completed"
                  : e?.stage || "draft"
            }
          >
            <option value="draft">Save a private draft</option>
            <option value="published">Published</option>
            {posters && (
              <option value="completed">Completed · close registration</option>
            )}
            <option value="archived">
              Archived · visible, registration closed
            </option>
            {posters && e && (
              <option value="removed">
                Unpublish / remove from website · keep applications
              </option>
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
              Feature on Homepage
              <select
                name="feature"
                defaultValue={e?.options?.feature || "auto"}
              >
                <option value="auto">Automatic</option>
                <option value="pin">Pin featured event</option>
                <option value="hide">Hide from spotlight</option>
              </select>
            </label>
            <label>
              Event status
              <select
                name="state"
                defaultValue={e?.options?.state || "scheduled"}
              >
                {["scheduled", "paused", "postponed", "cancelled"].map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label>
              Public poster
              <select
                name="poster"
                value={poster}
                onChange={(e) => setPoster(e.target.value)}
              >
                <option value="">No poster</option>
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
            <label>
              Fee information
              <input
                name="fee"
                maxLength={140}
                defaultValue={e?.options?.fee}
              />
            </label>
            <label>
              Eligibility
              <input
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
                  defaultChecked={e?.options?.[k]}
                />
                {v}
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
              <button onClick={() => batchTo(0)}>Reset batch</button>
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
          Search registrations
          <input
            maxLength={120}
            type="search"
            placeholder="Name, email, student ID or reference"
            value={q}
            onChange={(ev) => setQ(ev.target.value)}
          />
        </label>
        <label>
          Status
          <select
            value={filter}
            onChange={(ev) => {
              choose(ev.target.value);
              go(0);
              batchTo(0);
            }}
          >
            <option value="">All statuses</option>
            <option>pending</option>
            <option>approved</option>
            <option>rejected</option>
          </select>
        </label>
        <button className="btn">
          <Search size={16} /> Search
        </button>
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
              <summary>View answers</summary>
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
              Cancel and release seat
            </button>
          )}
          {r.status === "pending" && event.stage !== "archived" && (
            <div className="opLinks">
              <button
                disabled={busy}
                onClick={() => decide(r.reference, "approved")}
              >
                Approve
              </button>
              <button
                disabled={busy}
                onClick={() => decide(r.reference, "rejected")}
              >
                Reject
              </button>
            </div>
          )}
        </article>
      ))}
      <div className="opSub">
        <button disabled={!page || busy} onClick={() => go(page - 1)}>
          Previous
        </button>
        Page {page + 1}
        <button disabled={!data?.more || busy} onClick={() => go(page + 1)}>
          Next
        </button>
      </div>
    </>
  );
}
