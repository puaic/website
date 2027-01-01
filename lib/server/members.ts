import "server-only";
import { randomUUID, createHash, createHmac } from "node:crypto";
import { z } from "zod";
import { Problem, rows, transaction, verifiedTarget, type SQL } from "./db";
import { audit } from "./store";
import { approvedApplicationGrid, type ApplicationExportRow } from "../membership-requests";
import { requireFresh, siteOrigin, type Actor } from "./security";
import {
  parseRoster,
  memberEdit,
  parseSimpleRoster,
  planApprovedRoster,
  approvedRosterMaxBytes,
  simpleRosterColumns,
  publicMember,
  states,
  student,
  university,
  type Member,
} from "../members";

const ref = z.object({
  code: z.string().min(1).max(40),
  revision: z.number().int().positive(),
});
const batch = z.array(ref).min(1).max(25);
const request = z.discriminatedUnion("action", [
  z.object({ action: z.literal("exportApprovedApplications"), format: z.enum(["csv", "xlsx"]) }),
  z.object({
    action: z.literal("list"),
    directory: z.boolean(),
    q: z.string().trim().max(160),
    filter: z.enum([...states, "all"]),
    page: z.number().int().min(0).max(4000),
    format: z.enum(["csv", "xlsx"]).optional(),
    importReady: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("save"),
    target: ref.optional(),
    data: memberEdit,
  }),
  z.object({
    action: z.literal("status"),
    targets: batch,
    status: z.enum(states),
  }),
  z.object({ action: z.literal("approve"), targets: batch }),
  z.object({ action: z.literal("card"), target: ref }),
  z.object({
    action: z.literal("importSimple"),
    csv: z.string().max(approvedRosterMaxBytes),
    allowMissingPhone: z.boolean().default(true),
    fillMissingPhone: z.boolean().default(false),
    term: z.string().trim().min(1).max(160),
    consent: z.boolean(),
    confirm: z.string().length(64).optional(),
  }),
  z.object({
    action: z.literal("import"),
    csv: z.string().max(48000),
    directory: z.boolean(),
    confirm: z.string().length(64).optional(),
  }),
]);
const fields =
  "code,full_name,email,student_id,phone,department,term,member_role,status,consent,revision";
function requireRow<T>(row: T | undefined): T {
  if (!row) throw new Problem("Record changed. Refresh and try again.", 409);
  return row;
}
export async function convert(c: SQL, id: string) {
  const [app] = await rows<{
    email: string | null;
    full_name: string;
    subject: string;
    member_code: string | null;
    student_id: string | null;
    phone: string | null;
    public_consent: number;
  }>(
    c,
    "SELECT email,full_name,subject,member_code,student_id,phone,public_consent FROM cms_inbox WHERE id=? AND kind='membership' FOR UPDATE",
    [id],
  );
  requireRow(app);
  const [linked] = await rows<{ member_code: string }>(
    c,
    "SELECT member_code FROM member_applications WHERE application_id=?",
    [id],
  );
  if (linked) return linked.member_code;
  if (!app.email && !app.student_id)
    throw new Problem("Application identity is missing.", 409);
  const matches = await rows<Member>(
    c,
    "SELECT " +
      fields +
      " FROM club_members WHERE student_id=? OR email=? FOR UPDATE",
    [app.student_id, app.email],
  );
  const prior = matches[0];
  if (
    matches.length > 1 ||
    (prior &&
      app.student_id &&
      ((prior.student_id && prior.student_id !== app.student_id) ||
        prior.full_name.trim().toLowerCase() !==
          app.full_name.trim().toLowerCase()))
  )
    throw new Problem(
      "Student ID or name conflicts with an existing member. Verify the identity before approval.",
      409,
    );
  const code = prior?.code || app.member_code || "PU-" + randomUUID();
  if (!prior)
    await c.execute(
      "INSERT INTO club_members(code,qr_token,email,full_name,student_id,phone,term,member_role,consent) VALUES(?,?,?,?,?,?,?,?,?)",
      [
        code,
        randomUUID(),
        app.email,
        app.full_name,
        app.student_id,
        app.phone,
        app.subject,
        app.student_id ? "General Member" : "Member",
        app.public_consent ? 1 : 0,
      ],
    );
  else if (app.student_id && !prior.student_id)
    await c.execute(
      "UPDATE club_members SET student_id=?,phone=COALESCE(phone,?),consent=GREATEST(consent,?),revision=revision+1 WHERE code=?",
      [app.student_id, app.phone, app.public_consent ? 1 : 0, code],
    );
  await c.execute("INSERT INTO member_applications VALUES(?,?)", [id, code]);
  return code;
}
export async function manage(actor: Actor, input: unknown) {
  if (actor.role !== "owner") throw new Problem("Access denied.", 403);
  const parsed = request.safeParse(input);
  if (!parsed.success)
    throw new Problem("Check the member fields and selection.");
  const a = parsed.data;
  // Club roster operations use the same authenticated owner session as manual
  // member creation, approval and consented public-verification cards.
  // The private university directory retains separate step-up authentication.
  if (
    (a.action === "list" && a.directory && a.format) ||
    (a.action === "import" && a.directory && a.confirm)
  )
    requireFresh(actor);
  await verifiedTarget();
  return transaction(async (c) => {
    if (a.action === "exportApprovedApplications") {
      const data = await rows<ApplicationExportRow>(c,
        "SELECT i.full_name,i.student_id,i.phone,i.email,i.subject,i.created_at,i.status,COALESCE(a.member_code,i.member_code) AS member_code,i.message FROM cms_inbox i LEFT JOIN member_applications a ON a.application_id=i.id WHERE i.kind='membership' AND i.status='approved' ORDER BY i.created_at DESC,i.id LIMIT 5001");
      if (data.length > 5000) throw new Problem("Too many approved applications for one download. Contact the club administrator.");
      await audit(c,actor,"members.approvedApplications."+a.format,String(data.length));
      return {format:a.format,grid:approvedApplicationGrid(data)};
    }
    if (a.action === "list") {
      const table = a.directory ? "private_students" : "club_members";
      const search = a.q.replace(/[!%_]/g, "!$&") + "%";
      const args = a.q
        ? [
            search,
            search.toLowerCase(),
            search.toUpperCase(),
            ...(a.directory
              ? []
              : [search.toLowerCase().replace(/^pu-/, "PU-")]),
          ]
        : [];
      const where = a.q
        ? " AND (full_name LIKE ? ESCAPE '!' OR email LIKE ? ESCAPE '!' OR student_id LIKE ? ESCAPE '!'" +
          (a.directory ? "" : " OR code LIKE ? ESCAPE '!'") +
          ")"
        : "";
      const filter = !a.directory && a.filter !== "all" ? " AND status=?" : "";
      if (filter) args.push(a.filter);
      const size = a.format ? 1000 : 25;
      const data = await rows<Member>(
        c,
        "SELECT " +
          (a.directory
            ? "student_id,email,full_name,department,revision"
            : fields) +
          " FROM " +
          table +
          " WHERE 1=1" +
          where +
          filter +
          " ORDER BY full_name," +
          (a.directory ? "student_id" : "code") +
          " LIMIT " +
          (size + 1) +
          " OFFSET " +
          (a.format ? 0 : a.page * size),
        args,
      );
      await audit(
        c,
        actor,
        (a.directory ? "directory." : "members.") + (a.format || "list"),
        String(data.length),
      );
      if (a.format && data.length > size)
        throw new Problem("Narrow the search to 1,000 records or fewer.");
      const items = data
        .slice(0, size)
        .map((m) => (a.directory ? m : { ...m, consent: !!m.consent }));
      if (a.format) {
        if (a.importReady && !a.directory) return {
          format: a.format,
          grid: [
            simpleRosterColumns.split(","),
            ...items.map(m => [m.student_id ?? "", m.full_name, m.phone ?? "", m.member_role]),
          ],
        };
        const keys = a.directory
          ? (["student_id", "email", "full_name", "department"] as const)
          : ([
              "code",
              "full_name",
              "email",
              "student_id",
              "phone",
              "department",
              "term",
              "member_role",
              "status",
              "consent",
            ] as const);
        return {
          format: a.format,
          grid: [
            [...keys],
            ...items.map((m) => keys.map((k) => String(m[k] ?? ""))),
          ],
        };
      }
      return { items, more: data.length > size };
    }
    if (a.action === "approve") {
      for (const t of a.targets) {
        const [app] = await rows(
          c,
          "SELECT id FROM cms_inbox WHERE id=? AND revision=? AND kind='membership' AND status IN ('new','read','waitlisted') FOR UPDATE",
          [t.code, t.revision],
        );
        requireRow(app);
        await convert(c, t.code);
        await c.execute(
          "UPDATE cms_inbox SET status='approved',revision=revision+1 WHERE id=?",
          [t.code],
        );
        await audit(c, actor, "membership.approved", t.code);
      }
      return { message: "Approved " + a.targets.length + " applications." };
    }
    if (a.action === "importSimple") {
      let data;
      try {
        data = parseSimpleRoster(a.csv, a.allowMissingPhone);
      } catch (e) {
        throw new Problem((e as Error).message);
      }
      const existing = await rows<Member>(
        c,
        "SELECT " +
          fields +
          " FROM club_members WHERE student_id IN (" +
          data.map(() => "?").join(",") +
          ") FOR UPDATE",
        data.map((r) => r.student_id),
      );
      const plan = planApprovedRoster(data, existing, a.fillMissingPhone);
      const summary =
        plan.filter((r) => !r.old).length +
        " new, " +
        plan.filter((r) => r.old && !r.fillPhone).length +
        " existing (skipped, unchanged), " +
        plan.filter((r) => r.fillPhone).length +
        " existing missing phones to fill, " +
        plan.filter((r) => r.conflict).length +
        " conflicting identities (review manually), " +
        plan.filter((r) => !r.old && r.phone === null).length +
        " new members without phone.";
      const counts = "n=" + plan.filter(r => !r.old).length + ";s=" + plan.filter(r => r.old && !r.fillPhone).length + ";f=" + plan.filter(r => r.fillPhone).length + ";c=" + plan.filter(r => r.conflict).length;
      // Authenticate the exact preview (including consent and matched records)
      // with a server-only key, bound to the owner who requested it.
      const digest = createHmac("sha256", process.env.AUTH_SECRET!)
        .update(JSON.stringify(["approved-roster-v2", actor.id, plan, a.term, a.consent, a.allowMissingPhone, a.fillMissingPhone]))
        .digest("hex");
      if (!a.confirm) {
        await audit(c, actor, "members.preview-approved", counts);
        return {
          digest,
          summary,
          preview: plan.map((r) => ({
            ...r,
            member_role: r.designation,
            change: r.conflict ? "Existing ID - skipped; review identity" : r.fillPhone ? "Fill missing phone only" : r.old ? "Existing ID - skipped" : r.phone === null ? "Create - phone missing" : "Create",
          })),
        };
      }
      if (a.confirm !== digest)
        throw new Problem("Preview again. Records changed.", 409);
      for (const r of plan)
        if (!r.old)
          await c.execute(
            "INSERT INTO club_members(code,qr_token,email,student_id,full_name,phone,term,member_role,consent) VALUES(?,?,NULL,?,?,?,?,?,?)",
            [
              "PU-" + randomUUID(),
              randomUUID(),
              r.student_id,
              r.full_name,
              r.phone,
              a.term,
              r.designation,
              a.consent ? 1 : 0,
            ],
          );
        else if (r.fillPhone) {
          await c.execute(
            "UPDATE club_members SET phone=?,revision=revision+1 WHERE code=? AND revision=? AND (phone IS NULL OR phone='') AND status<>'archived'",
            [r.phone, r.old.code, r.old.revision],
          );
          await audit(c, actor, "member.fill-missing-phone", r.old.code);
        }
      await audit(c, actor, "members.import-approved", counts);
      return { message: "Imported approved roster: " + summary };
    }
    if (a.action === "import") {
      let data;
      try {
        data = parseRoster(a.csv, a.directory);
      } catch (e) {
        throw new Problem((e as Error).message);
      }
      const table = a.directory ? "private_students" : "club_members";
      const plan = [];
      const placeholders = data.map(() => "?").join(",");
      const existing = await rows<Member>(
        c,
        "SELECT full_name,department," +
          (a.directory
            ? "student_id,email,revision"
            : "student_id,email,revision,code,term,member_role") +
          " FROM " +
          table +
          " WHERE student_id IN (" +
          placeholders +
          ") OR email IN (" +
          placeholders +
          ") FOR UPDATE",
        [...data.map((r) => r.student_id), ...data.map((r) => r.email)],
      );
      for (const row of data) {
        const matches = existing.filter(
          (m) =>
            m.student_id === row.student_id ||
            m.email?.toLowerCase() === row.email,
        );
        const old = matches[0];
        if (
          matches.length > 1 ||
          (old &&
            (old.email?.toLowerCase() !== row.email ||
              old.student_id !== row.student_id))
        )
          throw new Problem(
            "Conflicting email or student ID on line " +
              (plan.length + 2) +
              ". Edit the existing record first.",
            409,
          );
        const unchanged =
          old &&
          old.full_name === row.full_name &&
          old.department === row.department &&
          (a.directory ||
            (old.term === row.term && old.member_role === row.member_role));
        plan.push({ row, old, unchanged });
      }
      const digest = createHash("sha256")
        .update(JSON.stringify([a.directory, plan]))
        .digest("hex");
      const created = plan.filter((p) => !p.old).length;
      const skipped = plan.filter((p) => p.unchanged).length;
      const summary =
        created +
        " new, " +
        (plan.length - created - skipped) +
        " updates" +
        (skipped ? ", " + skipped + " unchanged" : "");
      if (!a.confirm) {
        await audit(c, actor, "members.preview", summary);
        return {
          digest,
          summary,
          preview: plan.map(({ row, old, unchanged }) => ({
            ...row,
            change: unchanged ? "Unchanged" : old ? "Update" : "Create",
          })),
        };
      }
      if (a.confirm !== digest)
        throw new Problem("Preview again. Records changed.", 409);
      for (const { row: r, old, unchanged } of plan) {
        if (unchanged) continue;
        const id = old?.code || "PU-" + randomUUID();
        if (a.directory) {
          if (old)
            await c.execute(
              "UPDATE private_students SET full_name=?,department=?,revision=revision+1 WHERE student_id=?",
              [r.full_name, r.department, r.student_id],
            );
          else
            await c.execute(
              "INSERT INTO private_students(student_id,email,full_name,department) VALUES(?,?,?,?)",
              [r.student_id, r.email, r.full_name, r.department],
            );
        } else if (old)
          await c.execute(
            "UPDATE club_members SET full_name=?,department=?,term=?,member_role=?,consent=0,revision=revision+1 WHERE code=?",
            [r.full_name, r.department, r.term, r.member_role, id],
          );
        else
          await c.execute(
            "INSERT INTO club_members(code,qr_token,student_id,email,full_name,department,term,member_role) VALUES(?,?,?,?,?,?,?,?)",
            [
              id,
              randomUUID(),
              r.student_id,
              r.email,
              r.full_name,
              r.department,
              r.term,
              r.member_role,
            ],
          );
      }
      await audit(
        c,
        actor,
        a.directory ? "directory.import" : "members.import",
        summary,
      );
      return { message: "Imported " + summary + "." };
    }
    if (a.action === "save" && !a.target) {
      const m = a.data,
        code = "PU-" + randomUUID();
      await c.execute(
        "INSERT INTO club_members(code,qr_token,full_name,email,student_id,department,term,member_role,consent,phone) VALUES(?,?,?,?,?,?,?,?,?,?)",
        [
          code,
          randomUUID(),
          m.full_name,
          m.email,
          m.student_id,
          m.department,
          m.term,
          m.member_role,
          m.consent,
          m.phone ?? null,
        ],
      );
      await audit(c, actor, "member.create", code);
      return { message: "Member created." };
    }
    for (const t of a.action === "status" ? a.targets : [a.target!]) {
      const [m] = await rows<Member & { qr_token: string }>(
        c,
        "SELECT " +
          fields +
          ",qr_token FROM club_members WHERE code=? AND revision=? FOR UPDATE",
        [t.code, t.revision],
      );
      requireRow(m);
      if (a.action === "card") {
        if (!m.consent || m.status !== "active" || !siteOrigin())
          throw new Problem("Active membership and recorded consent required.");
        await audit(c, actor, "member.card", m.code);
        return {
          card: {
            ...publicMember(m),
            code: m.code,
            url: siteOrigin() + "/verify#" + m.qr_token,
          },
        };
      }
      if (a.action === "status") {
        await c.execute(
          "UPDATE club_members SET status=?,revision=revision+1 WHERE code=?",
          [a.status, m.code],
        );
        await audit(c, actor, "member." + a.status, m.code);
      } else {
        const r = a.data;
        await c.execute(
          "UPDATE club_members SET full_name=?,email=?,student_id=?,department=?,term=?,member_role=?,consent=?,phone=?,revision=revision+1 WHERE code=?",
          [
            r.full_name,
            r.email,
            r.student_id,
            r.department,
            r.term,
            r.member_role,
            r.consent,
            r.phone === undefined ? (m.phone ?? null) : r.phone,
            m.code,
          ],
        );
        await audit(c, actor, "member.edit", m.code);
      }
    }
    return { message: "Membership updated." };
  });
}
export async function checkMember(c: SQL, value: string, email?: string) {
  const self = email !== undefined;
  const term = value.trim();
  if (self && (!university(email) || !student.safeParse(term).success))
    return null;
  if (
    !self &&
    !/^(?:PU-)?[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(term)
  )
    return null;
  const [m] = await rows<Member>(
    c,
    "SELECT full_name,student_id,department,term,member_role,status,consent FROM club_members WHERE consent=1 AND status<>'archived' AND " +
      (self
        ? "student_id=? AND email=?"
        : term.toUpperCase().startsWith("PU-")
          ? "code=?"
          : "qr_token=?") +
      " LIMIT 1",
    self
      ? [term.toUpperCase(), email]
      : [term.toLowerCase().replace(/^pu-/, "PU-")],
  );
  return m ? publicMember(m) : null;
}
export async function studentPublicDetails(c: SQL, value: string) {
  const id = student.safeParse(value);
  if (!id.success) return null;
  const [record] = await rows<{ full_name: string; member_role: string }>(
    c,
    "SELECT full_name,member_role FROM club_members WHERE student_id=? AND status='active' AND consent=1 LIMIT 1",
    [id.data],
  );
  return record ? { name: record.full_name, role: record.member_role } : null;
}

export async function checkStudentPublic(c: SQL, value: string) {
  return !!(await studentPublicDetails(c, value));
}
