import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { encode } from "next-auth/jwt";
import { randomUUID } from "node:crypto";
import mysql from "mysql2/promise";
import { mkdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const base = process.env.TEST_URL;
assert.equal(
  base,
  "https://puaic-website-git-feature-puaic-complete-cms-puaic.vercel.app",
);
const url = new URL(process.env.DATABASE_URL || "");
assert.equal(url.pathname, "/puaic_cms_preview");
assert.ok(
  url.hostname.endsWith(".tidbcloud.com") &&
    decodeURIComponent(url.username).endsWith(".cms_preview"),
);
const connectDatabase = () =>
  mysql.createConnection({
    host: url.hostname,
    port: Number(url.port || 4000),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: "puaic_cms_preview",
    ssl: { rejectUnauthorized: true },
    connectTimeout: 20000,
  });
let database: mysql.Connection | undefined;
for (let attempt = 0; attempt < 3; attempt++) {
  try {
    database = await connectDatabase();
    break;
  } catch (e) {
    if (attempt === 2) throw e;
  }
}
assert.ok(database);
const db = database;
const browser = await chromium.launch({ channel: "chrome" });
const slug = process.env.TEST_EVENT_SLUG || "qa-flow-" + randomUUID();
assert.match(slug, /^qa-flow-[a-f0-9-]{36}$/);
let created = false;
const admin = await browser.newContext({
  baseURL: base,
  reducedMotion: "reduce",
});
const page = await admin.newPage();
const guest = await browser.newPage({
  baseURL: base,
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
try {
  if (process.env.QA_BYPASS_TOKEN) {
    for (const context of [admin, guest.context()])
      await context.route(base + "/**", async (route) =>
        route.continue({
          headers: {
            ...route.request().headers(),
            "x-vercel-protection-bypass": process.env.QA_BYPASS_TOKEN!,
          },
        }),
      );
  }
  const [marker] = await db.query<mysql.RowDataPacket[]>(
    "SELECT scope_name,database_name,runtime_name=SUBSTRING_INDEX(CURRENT_USER(),'@',1) AS ok FROM cms_environment WHERE singleton=1",
  );
  assert.ok(
    marker[0]?.ok &&
      marker[0].scope_name === "preview" &&
      marker[0].database_name === "puaic_cms_preview",
  );
  const cookie = "__Secure-authjs.session-token";
  const token = await encode({
    secret: process.env.AUTH_SECRET!,
    salt: cookie,
    token: {
      email: "puaic@pu.edu.bd",
      sub: randomUUID(),
      signedAt: Date.now(),
      freshAt: Date.now(),
    },
    maxAge: 900,
  });
  await admin.addCookies([
    {
      url: base!,
      name: cookie,
      value: token,
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
    },
  ]);
  await page.goto("/admin", { timeout: 90000 });
  await expect(page.locator(".envFlag")).toContainText("PREVIEW");
  await expect(page.locator(".envFlag")).toContainText("puaic_cms_preview");
  await expect(
    page.getByRole("heading", { name: "Event overview", exact: true }),
  ).toBeVisible({ timeout: 30000 });
  let reference = "";
  let submittedData: unknown;
  if (process.env.TEST_RESUME_SAVED === "1") {
    assert.ok(process.env.TEST_EVENT_SLUG);
    const [existing] = await db.execute<mysql.RowDataPacket[]>(
      "SELECT reference_id FROM registrations WHERE event_slug=? AND email=?",
      [slug, "qa-flow@example.invalid"],
    );
    assert.equal(existing.length, 1);
    reference = existing[0].reference_id;
  } else {
    await page.goto(
      process.env.TEST_EVENT_SLUG
        ? "/admin/events/" + slug + "/edit"
        : "/admin/events/new",
    );
    if (process.env.TEST_EVENT_SLUG)
      await expect(page.locator("form [name=title]")).toHaveValue(
        "QA isolated registration flow",
      );
    for (const [name, value] of Object.entries({
      title: "QA isolated registration flow",
      slug,
      venue: "Isolated preview only",
      description:
        "Synthetic event for registration verification; not a real PUAIC event.",
      capacity: "2",
    }))
      if (name !== "slug" || !process.env.TEST_EVENT_SLUG)
        await page.locator('form [name="' + name + '"]').fill(value);
    for (const [name, hours] of Object.entries({
      start: 48,
      end: 49,
      opens: -1,
      deadline: 47,
    }))
      await page
        .locator('form [name="' + name + '"]')
        .fill(
          new Date(Date.now() + (hours + 6) * 3600000)
            .toISOString()
            .slice(0, 16),
        );
    if ((await page.getByLabel("Question", { exact: true }).count()) === 0)
      await page.getByText("Add question", { exact: true }).click();
    await page.getByLabel("Question", { exact: true }).fill("QA custom answer");
    await page.locator("form [name=stage]").selectOption("published");
    page.on("dialog", (d) => d.accept());
    const saved = page.waitForResponse((r) => r.url().endsWith("/api/admin"), {
      timeout: 60000,
    });
    await page.getByRole("button", { name: "Save event", exact: true }).click();
    assert.equal((await saved).status(), 200);
    created = true;
    await page.waitForURL(base + "/admin", { timeout: 60000 });
    await guest.goto("/events", { timeout: 60000 });
    await guest.locator('a[href="/events/' + slug + '"]').click();
    await guest.getByText("Register for this event", { exact: true }).click();
    await expect(guest).toHaveURL(base + "/events/" + slug + "/register");
    await guest.getByLabel(/Full name/).fill("QA Dummy Participant");
    await guest.getByLabel(/Email address/).fill("qa-flow@example.invalid");
    await guest.getByLabel("QA custom answer").fill("=2+2");
    await guest.getByLabel("I agree", { exact: true }).check();
    const submission = guest.waitForResponse(
      (r) => r.url().endsWith("/api/register"),
      { timeout: 60000 },
    );
    await guest
      .getByRole("button", { name: "Submit registration", exact: true })
      .click();
    const response = await submission;
    assert.equal(response.status(), 201);
    reference = (await response.json()).reference;
    submittedData = response.request().postDataJSON();
    assert.match(reference, /^[A-F0-9]{24}$/);
    await expect(
      guest.getByText("Registration received", { exact: true }),
    ).toBeVisible();
  }
  const [registrations] = await db.execute<mysql.RowDataPacket[]>(
    "SELECT reference_id FROM registrations WHERE event_slug=? AND reference_id=?",
    [slug, reference],
  );
  assert.equal(registrations.length, 1);
  const [answers] = await db.execute<mysql.RowDataPacket[]>(
    "SELECT response_json FROM registration_answers WHERE event_slug=? AND reference_id=?",
    [slug, reference],
  );
  assert.ok(
    answers.some((r) => JSON.stringify(r.response_json).includes("=2+2")),
  );
  await page.goto("/admin/events/" + slug + "/registrations");
  await expect(
    page.getByRole("heading", { name: "QA Dummy Participant", exact: true }),
  ).toBeVisible({ timeout: 30000 });
  await page.getByText("View answers", { exact: true }).click();
  await expect(
    page
      .locator(".opRow")
      .filter({
        has: page.getByRole("heading", {
          name: "QA Dummy Participant",
          exact: true,
        }),
      }),
  ).toContainText("=2+2");
  const download = page.waitForEvent("download", { timeout: 60000 });
  await page.getByText("Excel", { exact: true }).click();
  const file = await download;
  assert.ok(file.suggestedFilename().endsWith(".xlsx"));
  await mkdir("test-results/flows", { recursive: true });
  const path = "test-results/flows/isolated-registration.xlsx";
  await file.saveAs(path);
  execFileSync("python", [
    "-c",
    "import zipfile,sys; z=zipfile.ZipFile(sys.argv[1]); s=''.join(z.read(n).decode() for n in z.namelist() if n.endswith('.xml')); assert 'QA Dummy Participant' in s and '=2+2' in s and 'QA custom answer' in s",
    path,
  ]);
  if (submittedData) {
    const duplicate = await guest.request.post("/api/register", {
      data: submittedData,
      headers: process.env.QA_BYPASS_TOKEN
        ? { "x-vercel-protection-bypass": process.env.QA_BYPASS_TOKEN }
        : {},
    });
    assert.equal(duplicate.status(), 409);
  }
  console.log(
    "PASS isolated TiDB registration and custom answers, admin participant list and Excel file contents",
  );
} finally {
  if (created) {
    await page.goto("/admin/events/" + slug + "/edit");
    await page.locator("form [name=stage]").selectOption("archived");
    const saved = page.waitForResponse((r) => r.url().endsWith("/api/admin"), {
      timeout: 60000,
    });
    await page.getByRole("button", { name: "Save event", exact: true }).click();
    assert.equal((await saved).status(), 200);
    const [records] = await db.execute<mysql.RowDataPacket[]>(
      "SELECT COUNT(*) AS n FROM registrations WHERE event_slug=?",
      [slug],
    );
    console.log(
      "Test event archived; its saved applications retained:",
      Number(records[0].n),
    );
  }
  await browser.close();
  await db.end();
}
