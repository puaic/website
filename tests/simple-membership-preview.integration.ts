import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db, rows, verifiedTarget } from "../lib/server/db";
import { manage, studentPublicDetails } from "../lib/server/members";
import { POST } from "../app/api/inbox/route";

// Authorized synthetic preview only; never execute against production.
test("simple recruitment approval and validated CSV roster on isolated preview", async (t) => {
  const u = new URL(process.env.DATABASE_URL!);
  assert.equal(process.env.VERCEL_ENV, "preview");
  assert.equal(u.pathname, "/puaic_cms_preview");
  assert.ok(decodeURIComponent(u.username).endsWith(".cms_preview"));
  assert.equal(await verifiedTarget(), "puaic_cms_preview");
  const pool = db();
  const [owner] = await rows<{ id: string }>(
    pool,
    "SELECT id FROM admin_users WHERE enabled=1 AND role_name='owner' LIMIT 1",
  );
  assert.ok(owner);
  const actor = { ...owner, role: "owner" as const, fresh: true };
  const appId = randomUUID(),
    campaign = randomUUID(),
    stamp = appId.slice(0, 8).toUpperCase(),
    sid = "QA" + stamp,
    csvId = "QB" + stamp;
  const phone = "01712345678";
  const csv = `student_id,full_name,phone,designation\n${csvId},Synthetic CSV Member,01700000000,General Member`;
  t.after(async () => {
    try {
      await pool.execute(
        "UPDATE cms_inbox SET status='archived' WHERE campaign=? AND student_id=?",
        [campaign, sid],
      );
      await pool.execute(
        "UPDATE cms_documents SET live_version=NULL,deleted_at=UTC_TIMESTAMP(3) WHERE id=?",
        [campaign],
      );
      await pool.execute(
        "UPDATE club_members SET status='archived',consent=0 WHERE student_id IN (?,?)",
        [sid, csvId],
      );
    } finally {
      await pool.end();
    }
  });
  await pool.execute(
    "INSERT INTO cms_documents(id,kind,version_no,live_version,updated_at,updated_by) VALUES(?,'campaign',1,1,UTC_TIMESTAMP(),?)",
    [campaign, actor.id],
  );
  await pool.execute(
    "INSERT INTO cms_versions VALUES(?,1,?,?,UTC_TIMESTAMP())",
    [
      campaign,
      JSON.stringify({
        title: "Synthetic QA term",
        questions: "",
        start: "2000-01-01T00:00:00Z",
        end: "2099-01-01T00:00:00Z",
      }),
      actor.id,
    ],
  );
  const submit = (number: string) =>
    POST(
      new Request("https://qa-puaic.invalid/api/inbox", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://qa-puaic.invalid",
          host: "qa-puaic.invalid",
          "x-vercel-forwarded-for": stamp,
        },
        body: JSON.stringify({
          name: "Synthetic Applicant",
          student_id: sid,
          phone: number,
          campaign,
          consent: true,
          public_consent: true,
          answers: [],
          questions: "",
          website: "",
        }),
      }),
    );
  assert.equal((await submit("invalid")).status, 400);
  assert.equal((await submit(phone)).status, 201);
  assert.equal((await submit(phone)).status, 409);
  const [application] = await rows<{ id: string }>(
    pool,
    "SELECT id FROM cms_inbox WHERE campaign=? AND student_id=?",
    [campaign, sid],
  );
  assert.ok(application);
  assert.equal(await studentPublicDetails(pool, sid), null);
  await manage(actor, {
    action: "approve",
    targets: [{ code: application.id, revision: 1 }],
  });
  const data = await manage(actor, {
    action: "list",
    directory: false,
    q: sid,
    filter: "all",
    page: 0,
  });
  assert.equal(data.items?.length, 1);
  assert.equal(data.items?.[0]?.email, null);
  assert.equal(data.items?.[0]?.phone, phone);
  assert.deepEqual(await studentPublicDetails(pool, sid), {
    name: "Synthetic Applicant",
    role: "General Member",
  });
  const input = { action: "importSimple", csv, term: "QA term", consent: true };
  const preview = await manage(actor, input);
  assert.equal(await studentPublicDetails(pool, csvId), null);
  assert.ok(preview.digest);
  await manage(actor, { ...input, confirm: preview.digest });
  assert.deepEqual(await studentPublicDetails(pool, csvId), {
    name: "Synthetic CSV Member",
    role: "General Member",
  });
  const again = await manage(actor, input);
  assert.match(again.summary || "", /1 existing/);
  await assert.rejects(
    manage(actor, { ...input, csv: csv + "\n" + csv.split("\n")[1] }),
  );
  assert.equal(
    (
      await rows<{ n: number }>(
        pool,
        "SELECT COUNT(*) AS n FROM registrations WHERE student_id IN (?,?)",
        [sid, csvId],
      )
    )[0].n,
    0,
  );
});
