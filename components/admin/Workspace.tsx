import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import {
  CalendarDays,
  LockKeyhole,
  LogOut,
  ArrowUpRight,
  Plus,
  Users,
  ChartNoAxesCombined,
  Clock3,
} from "lucide-react";
import { Logo } from "../Interactive";
import { currentAdmin, signIn, signOut } from "@/lib/server/auth";
import { limit, sameOrigin } from "@/lib/server/security";
import { loadEvent, statistics } from "@/lib/server/store";
import { db, rows } from "@/lib/server/db";
import { roles } from "@/lib/registration";
import { date, availability, events } from "@/lib/events";
import { Editor, Participants, ShareTools } from "./Operations";

async function login(newEvent: boolean) {
  "use server";
  const h = await headers();
  sameOrigin(h);
  await limit(h, "login", 20);
  await signIn("google", {
    redirectTo: newEvent ? "/admin/events/new" : "/admin",
  });
}
async function logout() {
  "use server";
  sameOrigin(await headers());
  await signOut({ redirectTo: "/admin" });
}
export async function Workspace({ path }: { path: string }) {
  const actor = await currentAdmin();
  if (!actor)
    return (
      <main className="operations sign">
        <section>
          <Logo />
          <p className="eyebrow">
            <LockKeyhole size={16} /> Private workspace
          </p>
          <h1>Event administration</h1>
          <p>
            Sign in with your authorized university Google account. Access is
            limited to approved organizers.
          </p>
          <form action={login.bind(null, path === "events/new")}>
            <button className="btn">
              Continue with Google <ArrowUpRight size={18} />
            </button>
          </form>
          <Link href="/">Back to PUAIC</Link>
        </section>
      </main>
    );
  const rights = roles[actor.role],
    edit = rights.includes("edit"),
    review = rights.includes("review");
  const match = /^events\/([a-z0-9-]+)\/(edit|registrations)$/.exec(path);
  const mode = match?.[2] || (path === "events/new" ? "new" : "overview");
  if (
    !match &&
    !["", "dashboard", "events", "events/new", "login"].includes(path)
  )
    notFound();
  if (
    (mode === "registrations" && !review) ||
    (["edit", "new"].includes(mode) && !edit)
  )
    notFound();
  const event = match ? await loadEvent(match[1], false) : null;
  if (match && !event) notFound();
  const taken = mode === "new"
    ? [
        "demo-workshop",
        ...events.map((item) => item.slug),
        ...(await rows<{ slug: string }>(db(), "SELECT slug FROM events")).map(
          (item) => item.slug,
        ),
      ]
    : undefined;
  return (
    <main className="operations">
      <div className="opTop">
        <Logo />
        <Link href="/admin">
          <CalendarDays size={18} /> Event desk
        </Link>
        <Link href="/events">
          Public calendar <ArrowUpRight size={16} />
        </Link>
        <form action={logout}>
          <button>
            <LogOut size={17} />
            Sign out
          </button>
        </form>
      </div>
      <div className="opBody">
        <div className="opTitle">
          <div>
            <p className="eyebrow">
              {mode === "overview" ? (
                "PUAIC  /  Administration"
              ) : (
                <Link href="/admin">← All events</Link>
              )}
            </p>
            <h1>
              {
                {
                  overview: "Event overview",
                  edit: "Edit event",
                  new: "Create an event",
                  registrations: "Participants",
                }[mode]
              }
            </h1>
          </div>
          {mode === "overview" && edit ? (
            <Link href="/admin/events/new" className="btn">
              <Plus size={18} /> New event
            </Link>
          ) : event && event.stage === "published" ? (
            <ShareTools slug={event.slug} />
          ) : null}
        </div>
        {mode === "overview" ? (
          <Overview actor={actor} />
        ) : mode === "registrations" && event ? (
          <Participants event={event} canExport={rights.includes("export")} />
        ) : (
          <Editor key={event?.slug ?? "new"} initial={event} taken={taken} />
        )}
      </div>
    </main>
  );
}
async function Overview({
  actor,
}: {
  actor: NonNullable<Awaited<ReturnType<typeof currentAdmin>>>;
}) {
  const { events, counts, role } = await statistics(actor);
  const sum = (status: "pending" | "approved") =>
    counts.reduce((s, e) => s + Number(e[status]), 0);
  const metrics = [
    {
      label: "Published events",
      n: events.filter((e) => e.stage === "published").length,
      icon: CalendarDays,
    },
    {
      label: "Reserved seats",
      n: events.reduce((s, e) => s + e.booked, 0),
      icon: Users,
    },
    { label: "Awaiting review", n: sum("pending"), icon: Clock3 },
    { label: "Approved", n: sum("approved"), icon: ChartNoAxesCombined },
  ];
  return (
    <>
      <div className="opMetrics">
        {metrics.map(({ label, n, icon: Icon }) => (
          <div key={label}>
            <Icon size={21} />
            <strong>{n}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="opSub">
        <h2>Event calendar</h2>
        <span>Asia / Dhaka</span>
      </div>
      {!events.length ? (
        <div className="opBox">
          <h3>No events yet</h3>
          <p>
            New events begin as drafts. Publish an event to make its
            registration schedule visible.
          </p>
        </div>
      ) : (
        events.map((e) => (
          <article className="opRow" key={e.slug}>
            <div>
              <small>
                {e.stage} · {e.category}
              </small>
              <h3>{e.title}</h3>
              <p>{date(e.start)}</p>
            </div>
            <div>
              <strong>
                {e.booked} / {e.capacity} reserved
              </strong>
              <progress
                aria-label="Reserved places"
                max={e.capacity}
                value={e.booked}
              />
              <p>{availability(e)}</p>
            </div>
            <div className="opLinks">
              {roles[role].includes("edit") && (
                <Link href={"/admin/events/" + e.slug + "/edit"}>Edit</Link>
              )}
              {roles[role].includes("review") && (
                <Link href={"/admin/events/" + e.slug + "/registrations"}>
                  Participants (
                  {Number(
                    counts.find((c) => c.event_slug === e.slug)?.pending || 0,
                  )}{" "}
                  pending)
                </Link>
              )}
              {e.stage === "published" && <ShareTools slug={e.slug} />}
            </div>
          </article>
        ))
      )}
    </>
  );
}
