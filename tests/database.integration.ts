import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { lookup, limit } from "../lib/server/security";
import { db, rows } from "../lib/server/db";
import {
  decide,
  loadEvent,
  participants,
  reserve,
  saveEvent,
} from "../lib/server/store";
import { draft } from "../lib/server/event-history";
import { standard } from "../lib/registration";

test("real SQL locking, uniqueness, form revisions, review and audit", async (t) => {
  const url = new URL(process.env.DATABASE_URL!);
  assert.ok(
    url.hostname === "localhost" &&
      url.pathname === "/puaic_test" &&
      !process.env.VERCEL,
  );
  t.after(() => db().end());
  const actor = await lookup("operator@example.invalid");
  assert.ok(actor?.role === "owner");
  assert.equal(await lookup("outsider@example.invalid"), null);
  const slug = "test-" + randomUUID(),
    time = (minutes: number) =>
      new Date(Date.now() + minutes * 60000).toISOString();
  const event = {
    slug,
    title: "Test fixture",
    category: "QA",
    description: "Local integration test",
    venue: "Local",
    stage: "draft",
    capacity: 2,
    start: time(60),
    end: time(120),
    opens: time(-5),
    deadline: time(50),
    form: { version: 0, fields: standard },
  };
  await saveEvent(actor, event);
  assert.equal(await loadEvent(slug, true), null);
  const request = (id: number) => ({
    slug,
    version: 2,
    answers: {
      name: ["Test User"],
      email: ["qa" + id + "@example.invalid"],
      student: ["TEST-" + id],
      privacy: ["I agree"],
    },
  });
  await assert.rejects(reserve(request(1)));
  const live = {
    ...event,
    stage: "published",
    form: { ...event.form, version: 1 },
  };
  await saveEvent(actor, live);
  await assert.rejects(saveEvent(actor, live));
  if (process.env.CMS_ENABLED === "1") {
    const original = await loadEvent(slug, false);
    assert.ok(original);
    const staged = { ...original, stage: "draft", title: "Unpublished" };
    await saveEvent(actor, staged);
    assert.equal((await loadEvent(slug, true))?.title, original.title);
    assert.equal((await draft(original)).title, staged.title);
    await assert.rejects(saveEvent(actor, staged));
    assert.equal((await draft(original, 1)).title, event.title);
  }
  await assert.rejects(reserve({ ...request(1), version: 1 }));
  await assert.rejects(
    reserve({ ...request(1), answers: { ...request(1).answers, privacy: [] } }),
  );
  const first = await reserve(request(1));
  await assert.rejects(
    reserve({
      ...request(2),
      answers: { ...request(2).answers, email: ["QA1@example.invalid"] },
    }),
    /already exists/,
  );
  await assert.rejects(
    reserve({
      ...request(2),
      answers: { ...request(2).answers, student: ["test-1"] },
    }),
    /already exists/,
  );
  const results = await Promise.allSettled(
    Array.from({ length: 12 }, (_, i) => reserve(request(i + 2))),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.ok(
    results
      .filter((r) => r.status === "rejected")
      .every((r) => r.reason.message.includes("full")),
  );
  assert.equal((await loadEvent(slug, true))?.booked, 2);
  await assert.rejects(
    saveEvent(actor, {
      ...live,
      capacity: 1,
      form: { ...live.form, version: 2 },
    }),
  );
  const list = await participants(actor, slug, "pending", "qa1@", 0);
  assert.equal(list.records.length, 1);
  assert.ok(list.records[0].answers.length >= 4);
  await decide(actor, slug, first, "rejected");
  await assert.rejects(decide(actor, slug, first, "approved"));
  const last = await reserve(request(20));
  await decide(actor, slug, last, "approved");
  assert.equal(
    (await participants(actor, slug, "approved", "", 0)).records.length,
    1,
  );
  assert.equal(
    (
      await rows(
        db(),
        "SELECT id FROM registration_history WHERE reference_id=?",
        [last],
      )
    ).length,
    2,
  );
  assert.equal(
    (await rows(db(), "SELECT id FROM admin_audit WHERE target_id=?", [last]))
      .length,
    1,
  );
  await saveEvent(actor, {
    ...live,
    draftVersion: process.env.CMS_ENABLED === "1" ? 3 : 0,
    stage: "archived",
    form: { ...live.form, version: 2 },
  });
  await assert.rejects(reserve(request(25)));
  await limit(new Headers(), slug, 1);
  await assert.rejects(limit(new Headers(), slug, 1), /Too many/);
});
