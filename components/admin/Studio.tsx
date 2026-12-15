"use client";
import Link from "next/link";
import { useState } from "react";
import {
  LayoutDashboard,
  Settings,
  Newspaper,
  Users,
  Images,
  CalendarDays,
  FolderOpen,
  LockKeyhole,
  ArrowUpRight,
} from "lucide-react";
import { demo, samples } from "@/lib/demo";
import { events, date, type ClubEvent } from "@/lib/events";
import {
  members,
  projects,
  announcements,
  gallery,
  groups,
} from "@/lib/content";
import { Logo } from "../Interactive";
import { Share } from "../EventTools";
import { Builder } from "./Builder";
import { Registrations } from "./Registrations";
import "./studio.css";
const sections = {
  Dashboard: LayoutDashboard,
  Events: CalendarDays,
  Members: Users,
  Projects: FolderOpen,
  News: Newspaper,
  Gallery: Images,
  Settings,
};
const root = "/admin/events/demo-workshop/";
const actions = ["edit", "form", "registrations"];
export function Studio({ path }: { path: string }) {
  const tab = path.split("/")[0],
    action = path.split("/").pop()!;
  const label =
    tab === "events" && action !== tab
      ? (
          {
            new: "Create event",
            edit: "Edit event",
            form: "Form builder",
            registrations: "Registrations",
          } as Record<string, string>
        )[action]
      : tab;
  return (
    <main className="studio">
      <aside>
        <Logo />
        <small>Club workspace</small>
        <nav aria-label="Admin">
          {Object.entries(sections).map(([name, Icon]) => (
            <Link
              key={name}
              href={"/admin/" + name.toLowerCase()}
              aria-current={name.toLowerCase() === tab ? "page" : undefined}
            >
              <Icon size={18} />
              {name}
            </Link>
          ))}
        </nav>
        <Link className="textLink" href="/">
          View website <ArrowUpRight size={16} />
        </Link>
      </aside>
      <div className="workspace">
        <small>PUAIC / {tab}</small>
        <h1>{label}</h1>
        <div className="notice demo">
          Local design demo · Fictional records only. Changes reset when you
          leave this page. No accounts, uploads or submissions.
        </div>
        {tab === "login" ? (
          <div className="panel">
            <LockKeyhole />
            <h2>Administrator access</h2>
            <p>
              Sign-in is unavailable until secure authentication is configured.
            </p>
            <Link className="btn" href="/admin/dashboard">
              View local interface
            </Link>
          </div>
        ) : tab === "dashboard" ? (
          <Dashboard />
        ) : tab === "events" ? (
          <>
            {actions.includes(action) && (
              <div className="actions">
                {actions.map((a) => (
                  <Link
                    className={a === action ? "btn compact" : "textLink"}
                    key={a}
                    href={root + a}
                  >
                    {a === "form"
                      ? "Form builder"
                      : a === "edit"
                        ? "Edit event"
                        : "Registrations"}
                  </Link>
                ))}
              </div>
            )}
            {action === "form" ? (
              <Builder />
            ) : action === "registrations" ? (
              <Registrations />
            ) : action === "events" ? (
              <EventList />
            ) : (
              <EventEditor create={action === "new"} />
            )}
          </>
        ) : (
          <Manager tab={tab} />
        )}
      </div>
    </main>
  );
}
function Dashboard() {
  const metrics = [
    ["Published archive", events.filter((e) => e.published).length],
    ["Upcoming demo events", 1],
    [
      "Active demo registrations",
      samples.filter((r) => r.status !== "Rejected").length,
    ],
    ["Sample participants", samples.length],
    ["Confirmed members", members.filter((m) => m.name).length],
  ];
  return (
    <>
      <div className="metrics">
        {metrics.map(([label, value]) => (
          <article key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="between">
        <h2>Recent sample submissions</h2>
        <Link href={root + "registrations"} className="textLink">
          Review responses
        </Link>
      </div>
      {samples
        .slice()
        .reverse()
        .map((s) => (
          <div key={s.id} className="record">
            <strong>{s.name}</strong>
            <span>{date(s.submitted)}</span>
            <span>{s.status}</span>
          </div>
        ))}
      <h2>Administrative activity</h2>
      <p>No audit log is connected in this preview.</p>
      <Link href="/admin/events/new" className="btn">
        Create event draft
      </Link>
    </>
  );
}
function EventList() {
  const [rows, set] = useState([demo]),
    [q, search] = useState("");
  return (
    <>
      <div className="between">
        <Link className="btn" href="/admin/events/new">
          New event
        </Link>
        <Share
          url={"/events/" + demo.slug + "/register"}
          label="Copy demo registration link"
        />
      </div>
      <label>
        Find an event
        <input type="search" onChange={(e) => search(e.target.value)} />
      </label>
      {rows
        .filter((r) => r.title.toLowerCase().includes(q.toLowerCase()))
        .map((r) => (
          <div className="panel" key={r.slug}>
            <small>
              {r.archived
                ? "Archived"
                : r.published
                  ? "Published preview"
                  : "Draft"}
            </small>
            <h3>{r.title}</h3>
            <div className="actions">
              {r.slug === demo.slug && (
                <>
                  <Link className="textLink" href={root + "edit"}>
                    Edit event
                  </Link>
                  <Link className="textLink" href={root + "form"}>
                    Form builder
                  </Link>
                  <Link className="textLink" href={root + "registrations"}>
                    Registrations
                  </Link>
                  <Link className="textLink" href="/events/demo-workshop">
                    Preview
                  </Link>
                </>
              )}
              <button
                onClick={() =>
                  set([
                    ...rows,
                    {
                      ...r,
                      slug: crypto.randomUUID(),
                      title: r.title + " (copy)",
                      published: false,
                      open: false,
                    },
                  ])
                }
              >
                Duplicate
              </button>
              <button
                onClick={() => {
                  if (
                    confirm("Change the archive status of this local sample?")
                  )
                    set(
                      rows.map((v) =>
                        v === r ? { ...v, archived: !v.archived } : v,
                      ),
                    );
                }}
              >
                {r.archived ? "Restore" : "Archive"}
              </button>
              {r.slug !== demo.slug && (
                <button onClick={() => set(rows.filter((v) => v !== r))}>
                  Discard copy
                </button>
              )}
            </div>
          </div>
        ))}
      <h2>Public archive · Read only</h2>
      {events
        .filter((e) => e.title.toLowerCase().includes(q.toLowerCase()))
        .map((e) => (
          <Link className="record" key={e.slug} href={"/events/" + e.slug}>
            {e.title}
            <ArrowUpRight size={18} />
          </Link>
        ))}
    </>
  );
}
function EventEditor({ create }: { create: boolean }) {
  const [draft, set] = useState<Partial<ClubEvent>>(create ? {} : demo),
    [show, preview] = useState(false);
  function text(
    key:
      "title" | "venue" | "category" | "fee" | "eligibility" | "requirements",
    label: string,
  ) {
    return (
      <label>
        {label}
        <input
          value={draft[key] || ""}
          onChange={(e) => set({ ...draft, [key]: e.target.value })}
        />
      </label>
    );
  }
  return (
    <div className="panel">
      <div className="fields">
        {text("title", "Event title")}
        {text("category", "Category")}
        {text("venue", "Venue or online platform")}
        {text("fee", "Fee information")}
        {(["start", "end", "opens", "deadline"] as const).map((key) => (
          <label key={key}>
            {key} · Dhaka
            <input
              type="datetime-local"
              defaultValue={
                draft[key]
                  ? new Date(Date.parse(draft[key]) + 21600000)
                      .toISOString()
                      .slice(0, 16)
                  : ""
              }
              onChange={(e) =>
                set({
                  ...draft,
                  [key]: e.target.value
                    ? new Date(e.target.value + "+06:00").toISOString()
                    : undefined,
                })
              }
            />
          </label>
        ))}
        {text("eligibility", "Eligibility")}
        {text("requirements", "Requirements")}
        <label>
          Participant limit
          <input
            type="number"
            min="1"
            value={draft.capacity || ""}
            onChange={(e) =>
              set({ ...draft, capacity: Number(e.target.value) })
            }
          />
        </label>
        <label>
          Duplicate policy
          <select>
            <option>Unique email</option>
            <option>Unique student ID</option>
            <option>Allow repeats</option>
          </select>
        </label>
      </div>
      <label>
        Description
        <textarea
          value={draft.description || ""}
          onChange={(e) => set({ ...draft, description: e.target.value })}
        />
      </label>
      {(["speakers", "schedule"] as const).map((key) => (
        <label key={key}>
          {key} ? one per line
          <textarea
            value={draft[key]?.join("\n") || ""}
            onChange={(e) =>
              set({ ...draft, [key]: e.target.value.split("\n") })
            }
          />
        </label>
      ))}
      <label>
        Event banner
        <input disabled type="file" accept="image/png,image/jpeg,image/webp" />
      </label>
      {(["published", "open", "cancelled"] as const).map((k) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={!!draft[k]}
            onChange={() => set({ ...draft, [k]: !draft[k] })}
          />{" "}
          {k === "open" ? "Registration open" : k}
        </label>
      ))}
      <button className="btn" onClick={() => preview(!show)}>
        {show ? "Hide preview" : "Preview draft"}
      </button>
      {show && (
        <article className="panel">
          <small>
            {draft.published ? "Published preview" : "Unpublished"} ·{" "}
            {draft.category}
          </small>
          <h3>{draft.title || "Untitled event"}</h3>
          <p>{draft.description}</p>
          <p>{draft.speakers?.join(", ")}</p>
          {draft.schedule?.map((entry, i) => (
            <p key={i}>{entry}</p>
          ))}
          <p>
            {draft.start && date(draft.start)} · {draft.venue}
          </p>
          <p>
            {draft.cancelled ? "Cancelled" : draft.open ? "Open" : "Closed"} ·{" "}
            {draft.fee}
          </p>
        </article>
      )}
    </div>
  );
}
function Manager({ tab }: { tab: string }) {
  const data: Record<string, string[]> = {
    members: members.map((m) => m.role),
    projects: projects.map((p) => p.title),
    news: announcements.map((n) => n.title),
    gallery: gallery.map((g) => g.caption),
    settings: ["Homepage introduction", "Membership status", "Club contact"],
  };
  const [edit, set] = useState<number | null>(null),
    [items, update] = useState(data[tab]),
    [q, search] = useState("");
  const [title, change] = useState("");
  return (
    <>
      <div className="between">
        <h2>{items.length} entries</h2>
        <button
          className="btn"
          onClick={() => {
            set(items.length);
            change("");
          }}
        >
          Add draft
        </button>
      </div>
      <label>
        Search
        <input type="search" onChange={(e) => search(e.target.value)} />
      </label>
      {edit !== null && (
        <div className="panel">
          <label>
            {tab === "members" ? "Display name" : "Title"}
            <input value={title} onChange={(e) => change(e.target.value)} />
          </label>
          {tab === "members" && (
            <>
              <label>
                Group
                <select>
                  {groups.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
              {[
                "Designation",
                "Department",
                "Committee term",
                "Display order",
                "Portrait focal point",
              ].map((t) => (
                <label key={t}>
                  {t}
                  <input />
                </label>
              ))}
            </>
          )}
          <label>
            Details
            <textarea />
          </label>
          <label>
            Image · unavailable in preview
            <input type="file" disabled />
          </label>
          <div className="actions">
            <button
              className="btn"
              disabled={!title.trim()}
              onClick={() => {
                const next = [...items];
                next[edit] = title;
                update(next);
                set(null);
              }}
            >
              Apply label locally
            </button>
            <button onClick={() => set(null)}>Cancel</button>
          </div>
        </div>
      )}
      {items.map(
        (name, i) =>
          name.toLowerCase().includes(q.toLowerCase()) && (
            <div key={i} className="record">
              <strong>{name}</strong>
              <button
                onClick={() => {
                  change(name);
                  set(i);
                }}
              >
                Edit
              </button>
              <button
                disabled={edit !== null}
                onClick={() => {
                  if (confirm("Archive this preview item?"))
                    update(items.filter((_, j) => i !== j));
                }}
              >
                Archive
              </button>
            </div>
          ),
      )}
    </>
  );
}
