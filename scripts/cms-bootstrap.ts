import mysql from "mysql2/promise";
import { options, rows } from "../lib/server/db";
import { baseline } from "../lib/server/baseline";
import { validateContent } from "../lib/server/cms-schema";
import { isDeepStrictEqual } from "node:util";

async function run() {
  const scope = process.env.MIGRATION_SCOPE;
  if (
    process.env.VERCEL ||
    process.env.CMS_ENABLED !== "1" ||
    !(scope === "development" || scope === "preview")
  )
    throw Error();
  const apply = process.argv.includes("--apply");
  const admin = options(process.env.MIGRATION_URL || "", scope, true),
    app = options(process.env.DATABASE_URL || "", scope);
  if (
    admin.host !== app.host ||
    admin.port !== app.port ||
    admin.database !== app.database ||
    admin.user === app.user ||
    !["puaic_test", "puaic_cms_preview"].includes(app.database)
  )
    throw Error();
  const c = await mysql.createConnection(admin);
  try {
    const [owner] = await rows<{ id: string }>(
      c,
      "SELECT id FROM admin_users WHERE email=? AND enabled=1 AND role_name='owner'",
      [process.env.BOOTSTRAP_ADMIN || ""],
    );
    if (!owner) throw Error();
    const existing = await rows<{ id: string }>(
      c,
      "SELECT id FROM cms_documents",
    );
    const added = baseline.filter((x) => !existing.some((y) => y.id === x.id));
    for (const x of added) validateContent(x.kind, x.data);
    console.log("Before", existing.length, "New", added.length);
    if (!apply) return;
    const runtime = await mysql.createConnection({
      ...app,
      database: undefined,
    });
    await runtime.end();
    if (!/^[a-zA-Z0-9_.]+$/.test(app.user)) throw Error();
    const account =
      mysql.escape(app.user) +
      "@" +
      (scope === "development" ? "'localhost'" : "'%'");
    const grants: Record<string, string> = {
      event_options: "SELECT, INSERT, UPDATE",
      event_waitlist: "SELECT, INSERT",
      cms_event_history: "SELECT, INSERT",
      admin_users: "SELECT, INSERT, UPDATE",
      events: "SELECT, INSERT, UPDATE",
      registration_forms: "SELECT, INSERT",
      form_fields: "SELECT, INSERT",
      registrations: "SELECT, INSERT, UPDATE",
      registration_answers: "SELECT, INSERT",
      registration_history: "SELECT, INSERT",
      admin_audit: "SELECT, INSERT",
      rate_limits: "SELECT, INSERT, UPDATE, DELETE",
      cms_environment: "SELECT",
      cms_state: "SELECT, UPDATE",
      cms_sessions: "SELECT, INSERT, UPDATE",
      cms_documents: "SELECT, INSERT, UPDATE",
      cms_versions: "SELECT, INSERT",
      cms_routes: "SELECT, INSERT",
      cms_inbox: "SELECT, INSERT, UPDATE",
      club_members: "SELECT, INSERT, UPDATE",
      member_applications: "SELECT, INSERT",
      private_students: "SELECT, INSERT, UPDATE",
      cms_attendance: "SELECT, INSERT, UPDATE",
      cms_media: "SELECT, INSERT",
    };
    for (const [name, rights] of Object.entries(grants))
      await c.query(
        "GRANT " +
          rights +
          " ON " +
          app.database +
          "." +
          name +
          " TO " +
          account,
      );
    await c.beginTransaction();
    await c.execute(
      "INSERT INTO cms_environment(singleton,scope_name,database_name,runtime_name,active_committee) VALUES(1,?,?,?,'term-2026') ON DUPLICATE KEY UPDATE singleton=singleton",
      [scope, app.database, app.user],
    );
    const check = await rows(
      c,
      "SELECT 1 FROM cms_environment WHERE singleton=1 AND runtime_name=? AND scope_name=? AND database_name=DATABASE() FOR UPDATE",
      [app.user, scope],
    );
    if (check.length !== 1) throw Error();
    for (const item of added) {
      const data = JSON.stringify(item.data);
      await c.execute(
        "INSERT INTO cms_documents VALUES(?,?,1,1,NULL,UTC_TIMESTAMP(3),?)",
        [item.id, item.kind, owner.id],
      );
      await c.execute(
        "INSERT INTO cms_versions VALUES(?,1,?,?,UTC_TIMESTAMP(3))",
        [item.id, data, owner.id],
      );
      await c.execute("INSERT INTO cms_routes VALUES(?,?,?)", [
        item.kind,
        item.data.slug,
        item.id,
      ]);
      const [v] = await rows<{ payload: string }>(
        c,
        "SELECT payload FROM cms_versions WHERE doc_id=? AND revision=1",
        [item.id],
      );
      if (
        !isDeepStrictEqual(
          typeof v.payload === "string" ? JSON.parse(v.payload) : v.payload,
          JSON.parse(data),
        )
      )
        throw Error();
    }
    await c.query(
      "INSERT INTO cms_state(singleton,committee_id) VALUES(1,'term-2026') ON DUPLICATE KEY UPDATE singleton=singleton",
    );
    await c.commit();
    console.log(
      "After",
      (await rows(c, "SELECT id FROM cms_documents")).length,
      "Verified",
      added.length,
    );
  } finally {
    await c.end();
  }
}
run().catch((e) => {
  console.error("Bootstrap stopped", Number(e?.errno) || "configuration");
  process.exitCode = 1;
});
