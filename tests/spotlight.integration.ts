import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { defaults, summary, clock, selectEvents } from "../lib/spotlight";
import { db, rows, verifiedTarget } from "../lib/server/db";
import { lookup } from "../lib/server/security";
import { decide, loadEvent, reserve, saveEvent } from "../lib/server/store";
import { standard } from "../lib/registration";
import { cleanImage } from "../lib/server/media";
import { readFile } from "node:fs/promises";
const now = Date.now(),
  at = (hours: number) => new Date(now + hours * 3600000).toISOString();
const sample = {
  year: 2026,
  slug: "qa-" + randomUUID(),
  category: "Technical workshop",
  title: "Machine Learning Bootcamp",
  venue: "Computer Lab · Presidency University",
  description:
    "Explore how raw data becomes a prediction through a hands-on model training session.",
  capacity: 40,
  stage: "published",
  form: { version: 0, fields: standard },
  published: true,
  open: true,
  booked: 37,
  opens: at(-10),
  deadline: at(21),
  start: at(26),
  end: at(62),
};
test("simulated lifecycle, priority, hidden seats and poster validation", async () => {
  const p = defaults;
  const state = (h: number) =>
    clock(summary(sample, p, now + h * 3600000), now + h * 3600000, p);
  assert.equal(state(-11).label, "Registration opens in");
  assert.ok(state(0).closing);
  assert.equal(state(21).label, "Event starts in");
  assert.equal(state(26).label, "Event ends in");
  assert.equal(state(61).live, true);
  assert.ok(state(62).expired);
  assert.deepEqual(selectEvents([], p, now), []);
  assert.deepEqual(selectEvents([sample], p, Date.parse(sample.end)), []);
  for (const options of [
    { state: "cancelled" },
    { state: "postponed" },
    { feature: "hide" },
  ] as const)
    assert.equal(selectEvents([{ ...sample, options }], p, now).length, 0);
  assert.equal(
    selectEvents(
      [
        { ...sample, published: false },
        { ...sample, archived: true },
      ],
      p,
      now,
    ).length,
    0,
  );
  const second = { ...sample, slug: "other", start: at(-1) };
  assert.equal(selectEvents([sample, second], p, now)[0].slug, "other");
  assert.equal(
    selectEvents([sample, second], { ...p, order: [sample.slug] }, now)[0].slug,
    sample.slug,
  );
  assert.equal(
    summary({ ...sample, options: { state: "paused" } }, p, now).status,
    "Registration paused",
  );
  for (const left of [3, 1, 0]) {
    const e = summary({ ...sample, booked: 40 - left }, p, now);
    assert.equal(e.left, left);
    assert.equal(e.limited, left > 0);
    assert.equal(e.status, left ? "Registration open" : "Fully booked");
  }
  for (const seats of ["hidden", "limited", "percent"] as const) {
    const e = summary(sample, { ...p, seats }, now);
    assert.equal(e.total, undefined);
    assert.equal(e.left, undefined);
    if (seats !== "percent") assert.equal(e.percent, undefined);
  }
  assert.equal(
    summary({ ...sample, options: { unlimited: true } }, p, now).total,
    undefined,
  );
  assert.ok(
    summary({ ...sample, options: { team: true } }, p, now).options?.team,
  );
  await assert.rejects(cleanImage(Buffer.from("<svg onload='alert(1)'/>")));
  assert.ok(
    (await cleanImage(await readFile("public/titanic.jpg"))).length > 100,
  );
});
test("isolated live seats, cancellation, waitlist, gestures and responsive clock", async (t) => {
  const url = new URL(process.env.DATABASE_URL!),
    base = process.env.AUTH_URL!;
  assert.ok(
    !process.env.VERCEL &&
      url.hostname === "localhost" &&
      url.pathname === "/puaic_test" &&
      url.username === "local_app" &&
      /^http:\/\/127\.0\.0\.1:\d+$/.test(base),
  );
  assert.equal(await verifiedTarget(), "puaic_test");
  t.after(() => db().end());
  const actor = await lookup("operator@example.invalid");
  assert.ok(actor);
  const first = {
    ...sample,
    capacity: 10,
    options: { feature: "pin", waitlist: true },
  };
  const second = {
    ...sample,
    slug: "qa-" + randomUUID(),
    title: "Data Science Lab",
    options: { waitlist: false },
    capacity: 1,
  };
  await saveEvent(actor, first);
  await saveEvent(actor, second);
  const request = (id: number, slug = first.slug, waitlist = false) => ({
    slug,
    version: 1,
    waitlist,
    answers: {
      name: ["Lab"],
      email: ["lab" + id + "@example.invalid"],
      student: ["QA" + id],
      privacy: ["I agree"],
    },
  });
  try {
    for (let i = 0; i < 9; i++) await reserve(request(i));
    const b = await chromium.launch({ channel: "chrome" });
    try {
      const page = await b.newPage({ baseURL: base, reducedMotion: "reduce" });
      await page.addInitScript(() => {
        const get = Date.now;
        Date.now = () => get() - 86400000 * 8;
      });
      let calls = 0;
      page.on("request", (r) => {
        if (r.url().endsWith("/api/spotlight")) calls++;
      });
      await page.goto("/");
      const panel = page.locator("#spotlight");
      await expect(panel.getByText("1 seat remaining")).toBeVisible();
      await expect(page.locator(".heroSignal")).toBeVisible();
      const sec = page.locator(".digits b").last(),
        value = await sec.innerText(),
        before = calls;
      await expect(sec).not.toHaveText(value, { timeout: 3500 });
      assert.ok(calls <= before + 1);
      await mkdir("test-results/spotlight", { recursive: true });
      for (const width of [320, 360, 390, 430, 768, 1024, 1366, 1920]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.evaluate(() => document.fonts.ready);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "overflow " + width,
        );
        if ([390, 1366].includes(width))
          await panel.screenshot({
            path: "test-results/spotlight/" + width + ".png",
          });
      }
      await panel.getByRole("button", { name: "Next event" }).click();
      await expect(panel.getByText(second.title)).toBeVisible();
      await page.keyboard.press("ArrowLeft");
      await expect(panel.getByText(first.title)).toBeVisible();
      const ref = await reserve(request(9));
      await reserve(request(10, first.slug, true));
      assert.equal((await loadEvent(first.slug, true))?.booked, 10);
      await reserve(request(11, second.slug));
      await assert.rejects(reserve(request(12, second.slug, true)));
      const payload = await (await page.request.get("/api/spotlight")).json();
      assert.equal(payload.events[0].left, 0);
      assert.ok(!JSON.stringify(payload).includes("example.invalid"));
      await decide(actor, first.slug, ref, "approved");
      await decide(actor, first.slug, ref, "rejected");
      assert.equal((await loadEvent(first.slug, true))?.booked, 9);
      assert.equal(
        (
          await rows(
            db(),
            "SELECT reference_id FROM event_waitlist WHERE event_slug=?",
            [first.slug],
          )
        ).length,
        1,
      );
      await page.route("**/api/spotlight", (r) =>
        r.fulfill({ status: 503, body: "{}" }),
      );
      await page.evaluate(() => window.dispatchEvent(new Event("focus")));
      await expect(
        page.getByText(/Live availability is temporarily/),
      ).toBeVisible();
    } finally {
      await b.close();
    }
  } finally {
    for (const item of [first, second])
      await saveEvent(actor, {
        ...item,
        stage: "archived",
        form: { ...item.form, version: 1 },
      });
  }
});
