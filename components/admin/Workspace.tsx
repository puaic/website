import { provider } from "@/lib/server/media";
import { draft, snapshots } from "@/lib/server/event-history";
import { SiteFrame } from "../SiteFrame";
import { EventDetail } from "../EventDetail";
import { published } from "@/lib/server/cms";
import { DeskForm } from "./DeskForm";
import { AdminPageNav, Sidebar } from "./Sidebar";
import { LiveAdminDashboard } from "./Management";
import { Publishing, ContentPreview, type Query } from "./Publishing";
import { Tools } from "./Tools";
import { MembershipRequestSummary } from "./MembershipRequests";
import { membershipRequestCounts, requestFilter } from "@/lib/membership-requests";
import { AdminActivity } from "./AdminActivity";
import { LanguageSwitch, T } from "@/components/Language";
import { cmsEnabled } from "@/lib/server/cms";
import Link, { ActionButton } from "@/components/FeedbackLink";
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
import {
  adminReturn,
  googleSessionAgeClaims,
  limit,
  sameOrigin,
} from "@/lib/server/security";
import { loadEvent, statistics } from "@/lib/server/store";
import { db, rows } from "@/lib/server/db";
import { roles } from "@/lib/registration";
import { date, availability, phase, events } from "@/lib/events";
import { Editor, Participants, ShareTools } from "./Operations";

async function login(newEvent: boolean) {
  "use server";
  const h = await headers();
  sameOrigin(h);
  await limit(h, "login", 20);
  await signIn(
    "google",
    {
      redirectTo: newEvent ? "/admin/events/new" : "/admin",
    },
    { claims: googleSessionAgeClaims },
  );
}
async function logout() {
  "use server";
  sameOrigin(await headers());
  await signOut({ redirectTo: "/admin" });
}
async function renew(path: string) {
  "use server";
  const h = await headers();
  sameOrigin(h);
  await limit(h, "reauth", 10);
  await signIn(
    "google",
    { redirectTo: adminReturn(path) },
    { claims: googleSessionAgeClaims, prompt: "select_account" },
  );
}
export async function Workspace({
  path,
  query,
}: {
  path: string;
  query: Query;
}) {
  const actor = await currentAdmin();
  if (!actor)
    return (
      <main className="operations sign">
        <section>
          <LanguageSwitch className="adminLanguage" />
          <Logo />
          <p className="eyebrow">
            <LockKeyhole size={16} /> <T>{"Private workspace"}</T></p>
          <h1><T>{"Event administration"}</T></h1>
          <p>
            <T>{"Sign in with your authorized university Google account. Access is limited to approved organizers. Admin sessions expire after one hour of inactivity."}</T></p>
          <form action={login.bind(null, path === "events/new")}>
            <ActionButton className="btn">
              <T>{"Continue with Google"}</T><ArrowUpRight size={18} />
            </ActionButton>
          </form>
          <Link href="/"><T>{"Back to PUAIC"}</T></Link>
        </section>
      </main>
    );
  const rights = roles[actor.role],
    edit = rights.includes("edit"),
    review = rights.includes("review");
  const cms = cmsEnabled();
  const requestCounts = cms && actor.role === "owner" ? membershipRequestCounts(await rows<{status:string;n:number|string}>(db(), "SELECT status,COUNT(*) AS n FROM cms_inbox WHERE kind='membership' GROUP BY status")) : undefined;
  if (cms && edit && /^preview\/[a-z0-9-]+$/.test(path))
    return <ContentPreview actor={actor} id={path.slice(8)} />;
  const dashboard = cms && ["","dashboard","login"].includes(path);
  const content = cms && edit && /^content(?:\/|$)/.test(path);
  const tool =
    cms &&
    [
      "settings",
      "help",
      "inbox/contact",
      "inbox/membership",
      "media",
      "access",
      "audit",
    ].includes(path);
  const match = /^events\/([a-z0-9-]+)\/(edit|registrations|preview)$/.exec(
    path,
  );
  const mode = match?.[2] || (path === "events/new" ? "new" : "overview");
  if (
    !match &&
    !content &&
    !tool &&
    !["", "dashboard", "events", "events/new", "login"].includes(path)
  )
    notFound();
  if (
    (mode === "registrations" && !review) ||
    (["edit", "new", "preview"].includes(mode) && !edit) ||
    (mode === "preview" && !cms)
  )
    notFound();
  const event = match ? await loadEvent(match[1], false) : null;
  if (match && !event) notFound();
  const restore = /^\d{1,8}$/.test(String(query.restore))
    ? Number(query.restore)
    : undefined;
  const editableEvent =
    cms && event && edit && ["edit", "preview"].includes(mode)
      ? await draft(event, restore)
      : event;
  if (mode === "preview" && editableEvent) {
    const site = await published();
    return (
      <>
        <div className="envFlag draftBar">
          CMS CONTENT PREVIEW · Event · registration disabled{" "}
          <Link href={"/admin/events/" + editableEvent.slug + "/edit"}>
            <T>{"Back to editor"}</T></Link>
        </div>
        <SiteFrame site={site}>
          <EventDetail
            e={editableEvent}
            feature={
              site.items.find(
                (i) => i.kind === "event" && i.data.slug === editableEvent.slug,
              )?.data
            }
            preview
          />
        </SiteFrame>
      </>
    );
  }
  const history =
    cms && mode === "edit" && event ? await snapshots(event.slug) : [];
  const posters =
    cms && ["new", "edit"].includes(mode)
      ? (
          await rows<{ id: string; alt: string }>(
            db(),
            "SELECT id,alt FROM cms_media ORDER BY uploaded_at DESC LIMIT 200",
          )
        ).map((p) => ({ ...p, id: "/api/media/" + p.id }))
      : undefined;
  const taken =
    mode === "new"
      ? [
          "demo-workshop",
          ...events.map((item) => item.slug),
          ...(
            await rows<{ slug: string }>(db(), "SELECT slug FROM events")
          ).map((item) => item.slug),
        ]
      : undefined;
  return (
    <main className="operations">
      <AdminActivity />
      <div className="opTop">
        <Logo />
        {cms && <Sidebar role={actor.role} />}
        <LanguageSwitch className="adminLanguage" />
        <Link className="viewSite" href="/events">
          <T>{"Public calendar"}</T><ArrowUpRight size={16} />
        </Link>
        <form action={renew.bind(null, path)}>
          <ActionButton><T>{"Reauthenticate"}</T></ActionButton>
        </form>
        <form action={logout}>
          <ActionButton>
            <LogOut size={17} />
            <T>{"Sign out"}</T></ActionButton>
        </form>
      </div>
      <div className={cms ? "deskLayout" : undefined}>
        <div className="opBody">
          {cms && <AdminPageNav role={actor.role} membershipPending={requestCounts?.pending} />}
          {dashboard ? (
            <LiveAdminDashboard role={actor.role} />
          ) : content ? (
            <Publishing path={path} actor={actor} query={query} />
          ) : tool ? (
            path === "inbox/membership" && actor.role === "owner" ? (
              <>
                <h1><T>{"Membership"}</T></h1>
                {requestCounts && <MembershipRequestSummary counts={requestCounts} filter={requestFilter(query.requestStatus)} />}
                <Tools
                  actor={actor}
                  path={path}
                  query={{ page: query.applications, requestStatus: query.requestStatus }}
                />
                <Publishing
                  path="content/campaign"
                  actor={actor}
                  query={query}
                />
              </>
            ) : (
              <Tools actor={actor} path={path} query={query} />
            )
          ) : (
            <>
              <div className="opTitle">
                <div>
                  <p className="eyebrow">
                    {mode === "overview" ? null : (
                      <Link href="/admin/events">← All events</Link>
                    )}
                  </p>
                  <h1>
                    <T>{{
                        preview: "Content preview",
                        overview: "Event overview",
                        edit: "Edit event",
                        new: "Create an event",
                        registrations: "Participants",
                      }[mode]}</T>
                  </h1>
                </div>
                {mode === "overview" && edit ? (
                  <Link href="/admin/events/new" className="btn">
                    <Plus size={18} /> <T>{"New event"}</T></Link>
                ) : event && event.stage === "published" ? (
                  <ShareTools slug={event.slug} />
                ) : null}
              </div>
              {mode === "overview" ? (
                <Overview actor={actor} />
              ) : mode === "registrations" && event ? (
                <>
                  {cms && (
                    <Waitlist
                      slug={event.slug}
                      page={Math.min(
                        10000,
                        Math.max(
                          0,
                          Number.parseInt(String(query.wait), 10) || 0,
                        ),
                      )}
                    />
                  )}
                  {cms && (
                    <DeskForm action="attendance">
                      <input name="slug" type="hidden" value={event.slug} />
                      <label>
                        <T>{"Check in approved participant"}</T><input
                          name="reference"
                          required
                          maxLength={24}
                          placeholder="Registration reference"
                        />
                      </label>
                    </DeskForm>
                  )}
                  <Participants
                    event={event}
                    canExport={rights.includes("export")}
                  />
                </>
              ) : (
                <>
                  {cms && event && (
                    <div className="opBox">
                      <Link
                        className="textLink"
                        target="_blank"
                        href={"/admin/events/" + event.slug + "/preview"}
                      >
                        Preview saved event ↗
                      </Link>
                      <p>
                        Saving a private draft keeps the published version
                        online. Archive to close registration. Choose a
                        revision, then save as a draft to restore it.
                      </p>
                      <details>
                        <summary><T>{"Event and form history"}</T></summary>
                        {history.map((h) => (
                          <p key={h.snapshot}>
                            <Link href={"?restore=" + h.snapshot}>
                              <T>{"Load revision"}</T>{h.snapshot} as draft ·{" "}
                              {new Date(h.created_at).toLocaleString("en-GB", {
                                timeZone: "Asia/Dhaka",
                              })}
                            </Link>
                          </p>
                        ))}
                      </details>
                      {restore && (
                        <p>
                          Reviewing revision {restore}. Changes have not been
                          saved.
                        </p>
                      )}
                    </div>
                  )}
                  {cms && event && (
                    <div className="opBox">
                      <h2><T>{"Post-event photos & recap"}</T></h2>
                      <p>
                        Published recap photos also appear in Gallery. Removing
                        an event from public view keeps its registrations.
                      </p>
                      <Link href={"/admin/content/event?slug=" + event.slug}>
                        <T>{"Edit recap & photos"}</T></Link>
                    </div>
                  )}
                  <Editor
                    uploadAvailable={!!provider()}
                    posters={posters}
                    key={(event?.slug ?? "new") + "-" + restore}
                    initial={editableEvent}
                    taken={taken}
                  />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
async function Waitlist({ slug, page }: { slug: string; page: number }) {
  const list = await rows<{ email: string; created_at: Date }>(
    db(),
    "SELECT w.email,w.created_at FROM event_waitlist w WHERE w.event_slug=? AND NOT EXISTS (SELECT 1 FROM registrations r WHERE r.event_slug=w.event_slug AND r.email=w.email) ORDER BY w.created_at,w.reference_id LIMIT 26 OFFSET " +
      page * 25,
    [slug],
  );
  if (!list.length && !page) return null;
  return (
    <details className="opBox">
      <summary>Waitlist · no seats reserved</summary>
      {list.slice(0, 25).map((v, i) => (
        <p key={i}>
          {page * 25 + i + 1}. {v.email} ·{" "}
          {new Date(v.created_at).toLocaleString("en-GB", {
            timeZone: "Asia/Dhaka",
          })}
        </p>
      ))}
      {page > 0 && <Link href={"?wait=" + (page - 1)}><T>{"Previous"}</T></Link>}{" "}
      {list.length > 25 && <Link href={"?wait=" + (page + 1)}><T>{"Next"}</T></Link>}
    </details>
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
            <span><T>{label}</T></span>
          </div>
        ))}
      </div>
      <div className="opSub">
        <h2><T>{"Event calendar"}</T></h2>
        <span>Asia / Dhaka</span>
      </div>
      {!events.length ? (
        <div className="opBox">
          <h3><T>{"No events yet"}</T></h3>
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
                {e.options?.removed
                  ? "Removed"
                  : e.stage === "published"
                    ? phase(e) === "Past"
                      ? "Completed"
                      : phase(e)
                    : e.stage}{" "}
                · {e.category}
              </small>
              <h3>{e.title}</h3>
              <p>{date(e.start)}</p>
            </div>
            <div>
              <strong>
                {e.booked} / {e.options?.unlimited ? "Unlimited" : e.capacity}{" "}
                reserved
              </strong>
              {!e.options?.unlimited && (
                <progress
                  aria-label="Reserved places"
                  max={e.capacity}
                  value={e.booked}
                />
              )}
              <p>{availability(e)}</p>
            </div>
            <div className="opLinks">
              {roles[role].includes("edit") && (
                <Link href={"/admin/events/" + e.slug + "/edit"}>
                  <T>{e.options?.removed ? "Restore or edit" : "Edit"}</T>
                </Link>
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
