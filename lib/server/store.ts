import "server-only";
import { latest } from "./event-history";
import { randomBytes, randomUUID } from "node:crypto";
import type { ResultSetHeader } from "mysql2";
import { availability, type Field } from "../events";
import { countSelections, optionId, optionTitle, sessionLeft, seriesFee, SESSION_FIELD, FEE_FIELD } from "../event-series";
import {
  consent,
  type ManagedEvent,
  type Participant,
  type Status,
} from "../registration";
import { db, Problem, rows, transaction, type SQL } from "./db";
import type { Actor } from "./security";
import { authorize, checkedAnswers, eventInput, submission } from "./policy";

type EventRow = {
  settings?: ManagedEvent["options"] | string;
  slug: string;
  title: string;
  category: string;
  description: string;
  venue: string;
  stage: ManagedEvent["stage"];
  starts_at: Date;
  ends_at: Date;
  opens_at: Date;
  closes_at: Date;
  capacity: number;
  booked: number;
  revision: number;
};
function parse<T>(raw: T | string): T {
  return typeof raw === "string" ? JSON.parse(raw) : raw;
}
function mapEvent(e: EventRow, fields: Field[] = []): ManagedEvent {
  return {
    options: e.settings ? parse(e.settings) : undefined,
    slug: e.slug,
    title: e.title,
    category: e.category,
    description: e.description,
    venue: e.venue,
    stage: e.stage,
    start: e.starts_at.toISOString(),
    end: e.ends_at.toISOString(),
    year: new Date(e.starts_at.getTime() + 21600000).getUTCFullYear(),
    opens: e.opens_at.toISOString(),
    deadline: e.closes_at.toISOString(),
    capacity:
      e.settings &&
      parse<NonNullable<ManagedEvent["options"]>>(e.settings).unlimited
        ? 2000
        : e.capacity,
    booked: e.booked,
    published: e.stage !== "draft",
    archived: e.stage === "archived",
    open: e.stage === "published",
    form: { version: e.revision, fields },
  };
}
const eventSelect = () =>
  process.env.CMS_ENABLED === "1"
    ? "SELECT events.*, o.settings FROM events LEFT JOIN event_options o ON o.event_slug=events.slug"
    : "SELECT * FROM events";
async function withSessionCounts(e:ManagedEvent,c:SQL=db(),lock=false){
  if(!e.options?.sessions?.length)return e;
  const records=await rows<{response_json:string|string[]}>(c,
    "SELECT a.response_json FROM registration_answers a JOIN registrations r ON r.reference_id=a.reference_id WHERE a.event_slug=? AND a.field_id=? AND r.status<>'rejected'"+(lock?" FOR UPDATE":""),
    [e.slug,SESSION_FIELD]);
  return {...e,sessionBooked:countSelections(records.map(r=>parse<string[]>(r.response_json)))};
}
export async function listEvents(publicOnly: boolean, activeOnly = false) {
  const list = await rows<EventRow>(
    db(),
    publicOnly
      ? activeOnly
        ? eventSelect() +
          " WHERE stage='published' AND ends_at>UTC_TIMESTAMP(3) ORDER BY starts_at LIMIT 500"
        : eventSelect() + " WHERE stage <> 'draft' ORDER BY starts_at LIMIT 500"
      : eventSelect() + " ORDER BY updated_at DESC LIMIT 500",
  );
  return Promise.all(list
    .map((e) => mapEvent(e))
    .filter((e) => !publicOnly || !e.options?.removed).map(e=>withSessionCounts(e)));
}
export async function loadEvent(
  slug: string,
  publicOnly: boolean,
  c: SQL = db(),
  lock = false,
) {
  const [row] = await rows<EventRow>(
    c,
    eventSelect() + " WHERE slug=?" + (lock ? " FOR UPDATE" : ""),
    [slug],
  );
  if (!row || (publicOnly && row.stage === "draft")) return null;
  if (
    publicOnly &&
    row.settings &&
    parse<{ removed?: boolean }>(row.settings).removed
  )
    return null;
  const fields = await rows<{ definition: Field | string }>(
    c,
    "SELECT definition FROM form_fields WHERE event_slug=? AND revision=? ORDER BY position_no",
    [slug, row.revision],
  );
  const form = fields.map((f) => parse<Field>(f.definition));
  return withSessionCounts(mapEvent(
    row,
    publicOnly ? form : form.filter((f) => f.id !== consent.id && f.id!==SESSION_FIELD && f.id!==FEE_FIELD),
  ),c,lock);
}
export async function audit(
  c: SQL,
  actor: Actor,
  operation: string,
  target: string,
) {
  await c.execute("INSERT INTO admin_audit VALUES (?,?,?,?,UTC_TIMESTAMP(3))", [
    randomUUID(),
    actor.id,
    operation,
    target,
  ]);
}
function duplicate(err: unknown): boolean {
  return (
    !!err &&
    typeof err === "object" &&
    "code" in err &&
    err.code === "ER_DUP_ENTRY"
  );
}
export async function saveEvent(actor: Actor, data: unknown) {
  authorize(actor.role, "edit");
  const e = eventInput(data);
  try {
    return await transaction(async (c) => {
      const [old] = await rows<EventRow>(
        c,
        "SELECT * FROM events WHERE slug=? FOR UPDATE",
        [e.slug],
      );
      if ((old?.revision ?? 0) !== e.form.version)
        throw new Problem(
          "This URL is taken or another editor saved changes. Reload before editing.",
          409,
        );
      if (!e.options?.unlimited && e.capacity < (old?.booked ?? 0))
        throw new Problem(
          "Capacity cannot be lower than reserved places.",
          409,
        );
      const cms = process.env.CMS_ENABLED === "1";
      if (!cms && e.options)
        throw new Problem("Event options require CMS activation.");
      if (
        cms &&
        old &&
        (old.booked || (e.stage === "published" && !e.options?.completed))
      ) {
        const previous = await loadEvent(e.slug, false, c, true);
        if (
          previous?.options?.completed &&
          e.stage === "published" &&
          !e.options?.completed &&
          (e.options?.state !== "scheduled" ||
            Date.parse(e.end) <= Date.now() ||
            Date.parse(e.deadline) <= Date.now() ||
            (Date.parse(e.deadline) === Date.parse(previous.deadline!) &&
              Date.parse(e.end) === Date.parse(previous.end!)))
        )
          throw new Problem(
            "To reopen this completed event, update its schedule and set registration to scheduled.",
          );
        if (old.booked && !!previous?.options?.team !== !!e.options?.team)
          throw new Problem("Cannot switch seat units with existing bookings.");
        if(old.booked){
          const before=previous?.options?.sessions||[];
          const after=e.options?.sessions||[];
          if(Boolean(before.length)!==Boolean(after.length))throw new Problem("Cannot switch between single and series registration with existing bookings.");
          for(const s of before){
            const count=previous?.sessionBooked?.[s.id]||0;
            if(count && !after.some(next=>next.id===s.id && next.capacity>=count))
              throw new Problem("A reserved session cannot be removed or have fewer seats than its bookings.",409);
          }
        }
      }
      if (
        e.options?.poster &&
        !(
          await rows(c, "SELECT 1 FROM cms_media WHERE id=?", [
            e.options.poster.slice(11),
          ])
        ).length
      )
        throw new Problem("Unknown poster.");
      for(const session of e.options?.sessions||[]){
        if(session.image && !(await rows(c,"SELECT 1 FROM cms_media WHERE id=?",[session.image.slice(11)])).length)throw new Problem("Unknown session image.");
      }
      const head = cms ? await latest(c, e.slug, true) : undefined;
      const pending =
        head?.pending && head.base_revision === old?.revision
          ? head.snapshot
          : 0;
      if ((e.draftVersion || 0) !== pending)
        throw new Problem(
          "Another draft has been saved. Reload this event.",
          409,
        );
      const revision = e.form.version + 1;
      async function snapshot(staged: boolean) {
        if (!cms) return;
        await c.execute(
          "INSERT INTO cms_event_history VALUES(?,?,?,?,?,?,UTC_TIMESTAMP(3))",
          [
            e.slug,
            (head?.snapshot || 0) + 1,
            staged ? e.form.version : revision,
            Number(staged),
            JSON.stringify(e),
            actor.id,
          ],
        );
      }
      if (cms && old && old.stage !== "draft" && e.stage === "draft") {
        await snapshot(true);
        await audit(c, actor, "event.draft", e.slug);
        return e.slug;
      }
      const args = [
        e.title,
        e.category,
        e.description,
        e.venue,
        e.stage,
        new Date(e.start),
        new Date(e.end),
        new Date(e.opens),
        new Date(e.deadline),
        e.options?.unlimited ? 4294967295 : e.capacity,
        revision,
        e.slug,
      ];
      if (old)
        await c.execute(
          "UPDATE events SET title=?,category=?,description=?,venue=?,stage=?,starts_at=?,ends_at=?,opens_at=?,closes_at=?,capacity=?,revision=?,updated_at=UTC_TIMESTAMP(3) WHERE slug=?",
          args,
        );
      else
        await c.execute(
          "INSERT INTO events(title,category,description,venue,stage,starts_at,ends_at,opens_at,closes_at,capacity,revision,slug,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3))",
          args,
        );
      await c.execute(
        "INSERT INTO registration_forms VALUES(?,?,UTC_TIMESTAMP(3))",
        [e.slug, revision],
      );
      const fields = [...e.form.fields, consent];
      await c.execute(
        "INSERT INTO form_fields VALUES " +
          fields.map(() => "(?,?,?,?,?)").join(","),
        fields.flatMap((f, i) => [
          e.slug,
          revision,
          f.id,
          i,
          JSON.stringify(f),
        ]),
      );
      if (cms)
        await c.execute(
          "INSERT INTO event_options VALUES(?,?) ON DUPLICATE KEY UPDATE settings=VALUES(settings)",
          [e.slug, JSON.stringify(e.options || {})],
        );
      await snapshot(false);
      await audit(c, actor, (old ? "edit." : "create.") + e.stage, e.slug);
      return e.slug;
    });
  } catch (err) {
    if (duplicate(err))
      throw new Problem("This event URL is already in use.", 409);
    throw err;
  }
}
export async function reserve(data: unknown) {
  const result = submission.safeParse(data);
  if (!result.success) throw new Problem("Check the submitted fields.");
  const { slug, version, answers } = result.data;
  try {
    return await transaction(async (c) => {
      // All booking, capacity and decision writes lock the same event first.
      const e = await loadEvent(slug, true, c, true);
      if (
        !e ||
        e.stage !== "published" ||
        (result.data.waitlist
          ? !e.options?.waitlist || availability(e) !== "Fully booked"
          : availability(e) !== "Registration open")
      )
        throw new Problem("Registration is closed or full.", 409);
      if (version !== e.form.version)
        throw new Problem(
          "The form changed. Reload and check your answers.",
          409,
        );
      const a = checkedAnswers(e.form.fields, answers);
      if(e.options?.sessions?.length){
        const selected=a[SESSION_FIELD]||[];
        if(!selected.length)throw new Problem("Choose at least one session.");
        for(const choice of selected){
          const session=e.options.sessions.find(s=>s.id===optionId(choice));
          if(!session || sessionLeft(session,e.sessionBooked)===0)throw new Problem("One of your selected sessions is full. Reload and choose available sessions.",409);
        }
        a[FEE_FIELD]=[String(seriesFee(e.options.sessions,selected,e.options.seriesBundleFee))];
      }
      const ref = randomBytes(12).toString("hex").toUpperCase();
      if (result.data.waitlist) {
        if (
          (
            await rows(
              c,
              "SELECT 1 FROM registrations WHERE event_slug=? AND (email=? OR student_id=?)",
              [slug, a.email[0], a.student?.[0] || null],
            )
          ).length
        )
          throw new Problem("Already registered.", 409);
        await c.execute(
          "INSERT INTO event_waitlist VALUES(?,?,?,?,?,?,UTC_TIMESTAMP(3))",
          [
            ref,
            slug,
            version,
            a.email[0],
            a.student?.[0] || null,
            JSON.stringify(a),
          ],
        );
        return ref;
      }
      const [update] = await c.execute<ResultSetHeader>(
        "UPDATE events SET booked=booked+1 WHERE slug=? AND booked<capacity AND opens_at<=UTC_TIMESTAMP(3) AND closes_at>UTC_TIMESTAMP(3) AND stage='published'",
        [slug],
      );
      if (update.affectedRows !== 1)
        throw new Problem("Registration is closed or full.", 409);
      await c.execute(
        "INSERT INTO registrations(reference_id,event_slug,revision,full_name,email,student_id,consent_at) VALUES(?,?,?,?,?,?,UTC_TIMESTAMP(3))",
        [ref, slug, version, a.name[0], a.email[0], a.student?.[0] || null],
      );
      const items = Object.entries(a).filter(([, v]) => v.length);
      await c.execute(
        "INSERT INTO registration_answers VALUES " +
          items.map(() => "(?,?,?,?,?)").join(","),
        items.flatMap(([id, v]) => [ref, slug, version, id, JSON.stringify(v)]),
      );
      await c.execute(
        "INSERT INTO registration_history VALUES(?,?,NULL,'pending',UTC_TIMESTAMP(3))",
        [randomUUID(), ref],
      );
      return ref;
    });
  } catch (err) {
    if (duplicate(err))
      throw new Problem(
        "A registration already exists for this email or student ID.",
        409,
      );
    throw err;
  }
}
export async function decide(
  actor: Actor,
  slug: string,
  ref: string,
  status: "approved" | "rejected",
) {
  authorize(actor.role, "review");
  return transaction(async (c) => {
    const [event] = await rows<EventRow>(
      c,
      "SELECT * FROM events WHERE slug=? FOR UPDATE",
      [slug],
    );
    if (!event || event.stage === "archived")
      throw new Problem("Event not available.", 409);
    const [r] = await rows<{ status: Status }>(
      c,
      "SELECT status FROM registrations WHERE event_slug=? AND reference_id=? FOR UPDATE",
      [slug, ref],
    );
    if (
      !r ||
      (r.status !== "pending" &&
        !(r.status === "approved" && status === "rejected"))
    )
      throw new Problem(
        "This submission has already been reviewed or is unavailable.",
        409,
      );
    if (
      r.status === "approved" &&
      process.env.CMS_ENABLED === "1" &&
      (
        await rows(
          c,
          "SELECT 1 FROM cms_attendance WHERE reference_id=? FOR UPDATE",
          [ref],
        )
      ).length
    )
      throw new Problem("A checked-in place cannot be released.", 409);
    await c.execute("UPDATE registrations SET status=? WHERE reference_id=?", [
      status,
      ref,
    ]);
    if (status === "rejected")
      await c.execute("UPDATE events SET booked=booked-1 WHERE slug=?", [slug]);
    await c.execute(
      "INSERT INTO registration_history VALUES(?,?,?,?,UTC_TIMESTAMP(3))",
      [randomUUID(), ref, actor.id, status],
    );
    await audit(c, actor, status, ref);
  });
}
export async function statistics(actor: Actor) {
  const [events, counts] = await Promise.all([
    listEvents(false),
    rows<{
      event_slug: string;
      pending: number;
      approved: number;
      rejected: number;
    }>(
      db(),
      "SELECT event_slug,SUM(status='pending') pending,SUM(status='approved') approved,SUM(status='rejected') rejected FROM registrations GROUP BY event_slug",
    ),
  ]);
  return { events, counts, role: actor.role };
}
export async function participants(
  actor: Actor,
  slug: string,
  filter: string,
  query: string,
  page: number,
  exportFormat?: "csv" | "xlsx",
) {
  authorize(actor.role, exportFormat ? "export" : "review");
  const args: (string | number)[] = [slug];
  let where = " WHERE event_slug=?";
  if (filter) {
    where += " AND status=?";
    args.push(filter);
  }
  if (query) {
    where +=
      " AND (LOCATE(LOWER(?),LOWER(full_name))>0 OR LOCATE(LOWER(?),email)>0 OR LOCATE(UPPER(?),student_id)>0 OR LOCATE(UPPER(?),reference_id)>0)";
    args.push(query, query, query, query);
  }
  const size = exportFormat ? 500 : 25;
  // Only bounded integers reach LIMIT. Never include a search term in a URL or audit record.
  if (!Number.isSafeInteger(page) || page < 0 || page > 10000)
    throw new Problem("Invalid page.");
  const list = await rows<{
    reference_id: string;
    full_name: string;
    email: string;
    student_id: string | null;
    status: Status;
    consent_at: Date;
  }>(
    db(),
    "SELECT * FROM registrations" +
      where +
      " ORDER BY consent_at DESC,reference_id LIMIT " +
      (size + 1) +
      " OFFSET " +
      page * size,
    args,
  );
  const more = list.length > size;
  list.splice(size);
  const records: Participant[] = list.map((r) => ({
    reference: r.reference_id,
    name: r.full_name,
    email: r.email,
    student: r.student_id,
    status: r.status,
    submitted: r.consent_at.toISOString(),
    answers: [],
  }));
  if (records.length) {
    const answers = await rows<{
      reference_id: string;
      definition: string | Field;
      response_json: string | string[];
    }>(
      db(),
      "SELECT a.reference_id,f.definition,a.response_json FROM registration_answers a JOIN form_fields f USING(event_slug,revision,field_id) WHERE a.event_slug=? AND a.reference_id IN (" +
        records.map(() => "?").join(",") +
        ") ORDER BY f.position_no",
      [slug, ...records.map((r) => r.reference)],
    );
    const index = new Map(records.map((r) => [r.reference, r]));
    for (const a of answers) {
      const f = parse<Field>(a.definition);
      index.get(a.reference_id)?.answers.push({
        label: f.label,
        id: f.id,
        value: (f.id===SESSION_FIELD?parse<string[]>(a.response_json).map(optionTitle):parse<string[]>(a.response_json)).join(", "),
      });
    }
  }
  await audit(
    db(),
    actor,
    exportFormat ? "export." + exportFormat : "view.registrations",
    slug,
  );
  return { records, more };
}
