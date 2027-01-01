import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db, rows, verifiedTarget } from "../lib/server/db";
import { manage, checkMember, checkStudentPublic, studentPublicDetails } from "../lib/server/members";
import { moderate } from "../lib/server/administration";
import { parseRoster, columns } from "../lib/members";
import { exportGrid } from "../lib/server/export";

test("isolated membership lifecycle", async (t) => {
  const u = new URL(process.env.DATABASE_URL!);
  assert.ok(
    !process.env.VERCEL &&
      u.hostname === "127.0.0.1" &&
      u.pathname === "/puaic_test",
  );
  const pool = db();
  t.after(() => pool.end());
  assert.equal(await verifiedTarget(), "puaic_test");
  const [admin] = await rows<{ id: string }>(
    pool,
    "SELECT id FROM admin_users WHERE enabled=1 AND role_name='owner' LIMIT 1",
  );
  const actor = { ...admin, role: "owner" as const, fresh: true };
  const cmd = (input: unknown) => manage(actor, input);
  const key = randomUUID(),
    sid = key.slice(0, 8).toUpperCase(),
    email = sid.toLowerCase() + "@student.presidency.edu.bd";
  await pool.execute(
    "INSERT INTO cms_documents(id,kind,version_no,updated_at,updated_by) VALUES(?,'campaign',1,UTC_TIMESTAMP(),?)",
    [key, actor.id],
  );
  await pool.execute(
    "INSERT INTO cms_versions VALUES(?,1,'{}',?,UTC_TIMESTAMP())",
    [key, actor.id],
  );
  const app = async (id: string, mail: string) =>
    pool.execute(
      "INSERT INTO cms_inbox(id,kind,campaign,form_revision,email,full_name,subject,message,notes,created_at) VALUES(?,'membership',?,1,?,'Test Person','Lab term','Test','',UTC_TIMESTAMP())",
      [id, key, mail],
    );
  await app(key, email);
  const approval = { id: key, status: "approved", revision: 1, notes: "" };
  await assert.rejects(moderate({ ...actor, role: "editor" }, approval));
  await assert.rejects(
    manage({ ...actor, role: "reviewer" }, { action: "list" }),
  );
  const results = await Promise.allSettled([
    moderate(actor, approval),
    moderate(actor, approval),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  const list = {
    action: "list",
    directory: false,
    q: email,
    filter: "all",
    page: 0,
  };
  const records = (await cmd(list)).items!;
  assert.equal(records.length, 1);
  const { code, revision } = records[0];
  assert.equal(await checkMember(pool, code), null);
  assert.equal(await checkStudentPublic(pool, sid), false);
  assert.equal(await studentPublicDetails(pool, sid), null);
  const data = {
    full_name: "Test Person",
    student_id: sid,
    email,
    term: "Lab",
    department: "Computing",
    member_role: "Member",
    consent: true,
  };
  await cmd({ action: "save", target: { code, revision }, data });
  await assert.rejects(
    cmd({ action: "save", data: { ...data, email: "duplicate" + email } }),
  );
  assert.equal(await checkMember(pool, sid), null);
  assert.equal(
    await checkMember(pool, sid, "other@student.presidency.edu.bd"),
    null,
  );
  const pub = await checkMember(pool, sid, email);
  assert.equal(await checkStudentPublic(pool, sid), true);
  assert.deepEqual(await studentPublicDetails(pool, sid), { name: "Test Person", role: "Member" });
  assert.deepEqual(pub, {
    name: "Test Person",
    department: "Computing",
    role: "Member",
    term: "Lab",
    student: "••••" + sid.slice(-2),
    active: true,
  });
  const card = (await cmd({ action: "card", target: { code, revision: 2 } }))
    .card!;
  assert.deepEqual(await checkMember(pool, card.url.split("#")[1]), pub);
  assert.deepEqual(await checkMember(pool, code), pub);
  const next = randomUUID();
  await app(next, "second" + email);
  await assert.rejects(
    cmd({
      action: "approve",
      targets: [
        { code: next, revision: 1 },
        { code: key, revision: 1 },
      ],
    }),
  );
  await cmd({ action: "approve", targets: [{ code: next, revision: 1 }] });
  await cmd({
    action: "status",
    targets: [{ code, revision: 2 }],
    status: "inactive",
  });
  assert.equal((await checkMember(pool, code))?.active, false);
  assert.equal(await checkStudentPublic(pool, sid), false);
  await cmd({
    action: "status",
    targets: [{ code, revision: 3 }],
    status: "archived",
  });
  assert.equal(await checkMember(pool, code), null);
  const header = columns + ",term,member_role\n";
  const row = sid + "," + email + ',"Test, Person",Computing,Next,Member';
  assert.throws(() => parseRoster(header + row + "\n" + row, false));
  assert.throws(() => parseRoster("bad\n" + row, false));
  const imp = {
    action: "import",
    csv: header + row + "\nZ" + sid + ",new" + email + ",Test,Arts,Next,Member",
    directory: false,
  };
  const plan = await cmd(imp);
  assert.equal(plan.summary, "1 new, 1 updates");
  await cmd({ ...imp, confirm: plan.digest });
  await assert.rejects(cmd({ ...imp, confirm: plan.digest }));
  const updated = (await cmd(list)).items![0];
  assert.equal(updated.status, "archived");
  assert.equal(updated.term, "Next");
  assert.equal(updated.consent, false);
  const dir = {
    action: "import",
    directory: true,
    csv: columns + "\nD" + sid + ",dir" + email + ",Student,Arts",
  };
  await cmd({ ...dir, confirm: (await cmd(dir)).digest });
  assert.equal((await cmd({ ...list, q: "dir" + email })).items?.length, 0);
  await assert.rejects(
    manage({ ...actor, fresh: false }, { ...list, directory: true, format: "csv" }),
  );
  const grid = (await cmd({ ...list, format: "xlsx" })).grid!;
  assert.ok((await exportGrid(grid, "xlsx")) instanceof ArrayBuffer);
  assert.match(String(await exportGrid([["=1+1"]], "csv")), /'=1/);
});
