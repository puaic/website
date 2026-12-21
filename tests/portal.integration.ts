import next from "next";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { chromium, expect } from "@playwright/test";
import { encode } from "next-auth/jwt";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";

const baseURL = process.env.AUTH_URL!;
const database = new URL(process.env.DATABASE_URL!);
assert(!process.env.VERCEL && /^http:\/\/127\.0\.0\.1:\d+$/.test(baseURL));
assert(
  database.hostname === "localhost" && database.pathname === "/puaic_test",
);
assert.equal(process.env.ADMIN_EMAILS, "operator@example.invalid");
// Isolate sign-in and bind only to loopback for this test process.
process.env.AUTH_SECRET = randomBytes(48).toString("hex");
process.env.AUTH_GOOGLE_ID = "synthetic";
process.env.AUTH_GOOGLE_SECRET = "synthetic";
const app = next({
  dev: false,
  hostname: "127.0.0.1",
  port: Number(new URL(baseURL).port),
});
await app.prepare();
const server = createServer(app.getRequestHandler());
await new Promise<void>((resolve, reject) =>
  server
    .once("error", reject)
    .listen(Number(new URL(baseURL).port), "127.0.0.1", resolve),
);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const context = await browser.newContext({
    baseURL,
    reducedMotion: "reduce",
  });
  const salt = "authjs.session-token";
  const value = await encode({
    secret: process.env.AUTH_SECRET!,
    salt,
    token: {
      email: process.env.ADMIN_EMAILS,
      sub: randomUUID(),
      signedAt: Date.now(),
      freshAt: Date.now(),
    },
    maxAge: 600,
  });
  await context.addCookies([
    { url: baseURL, name: salt, value, httpOnly: true },
  ]);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.name));
  page.setDefaultTimeout(7000);
  for (const route of [
    "",
    "content",
    "settings",
    "inbox/membership",
    "content/gallery",
    "content/committee",
    "events/new",
    "content/home/home",
    "content/intro/intro-about",
    "content/intro/intro-history",
    "content/projects",
    "content/research",
    "content/settings/settings",
    "content/gallery/new",
    "content/committee/term-2026",
    "inbox/contact",
  ]) {
    const response = await page.goto("/admin/" + route, {
      waitUntil: "domcontentloaded",
    });
    assert.equal(response?.status(), 200, route);
    await expect(page.locator(".deskLayout")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    if (route === "settings") await page.getByText("Advanced Settings").click();
    if (route === "content")
      await expect(
        page.locator(".opBody > .manageList .manageRow"),
      ).toHaveCount(6);
    for (const width of [1440, 900, 390, 320]) {
      await page.setViewportSize({ width, height: 850 });
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        throw Error("Overflow " + route + " " + width);
      const capture = async (name: string) =>
        page.screenshot({
          path: "test-results/portal/" + name + "-" + width + ".png",
        });
      if (
        [
          "",
          "content",
          "settings",
          "events/new",
          "content/committee/term-2026",
        ].includes(route) &&
        width !== 320
      )
        await capture(route.replaceAll("/", "-") || "overview");
      if (route === "content" && width === 390) {
        await page.locator(".drawerToggle").click();
        await expect(page.locator("dialog nav a")).toHaveCount(7);
        await capture("drawer");
        await page.keyboard.press("Escape");
        await expect(page.locator("dialog")).not.toBeVisible();
      }
    }
    console.log("Checked", route || "overview");
  }
  await page.locator(".drawerToggle").click();
  await page.getByRole("link", { name: "Events", exact: true }).click();
  await expect(page).toHaveURL(baseURL + "/admin/events");
  await page.setViewportSize({ width: 1280, height: 900 });
  const slug = "portal-" + randomUUID();
  await page.goto("/admin/events/new");
  for (const [name, value] of Object.entries({
    title: "Local portal check",
    slug,
    venue: "Local test",
    description: "Local only",
  }))
    await page.locator("form [name=" + name + "]").fill(value);
  for (const [name, h] of Object.entries({
    start: 48,
    end: 49,
    opens: -24,
    deadline: 46,
  }))
    await page
      .locator("form [name=" + name + "]")
      .fill(
        new Date(Date.now() + (h + 6) * 3600000).toISOString().slice(0, 16),
      );
  for (const stage of ["published", "removed", "archived"]) {
    if (stage !== "published")
      await page.goto("/admin/events/" + slug + "/edit");
    await page.locator("select[name=stage]").selectOption(stage);
    if (stage !== "archived") page.once("dialog", (d) => d.accept());
    const saved = page.waitForResponse((r) => r.url().endsWith("/api/admin"));
    await page.getByRole("button", { name: "Save event" }).click();
    assert.equal((await saved).status(), 200);
    await page.waitForURL(baseURL + "/admin");
    const route = await context.request.get("/events/" + slug);
    const html = await route.text();
    assert.equal(html.includes("Local portal check"), stage !== "removed");
    const calendar = await (await context.request.get("/events")).text();
    assert.equal(calendar.includes(slug), stage !== "removed");
    console.log("Event", stage);
  }
  const response = await context.request.post("/api/cms", {
    headers: { origin: baseURL },
    data: {
      action: "save",
      version: 0,
      kind: "gallery",
      data: {
        title: "Local photo test",
        slug,
        image: "/titanic.jpg",
        alt: "Titanic",
      },
    },
  });
  assert.equal(response.status(), 200);
  const fixture = await response.json();
  const visible = async () =>
    (await (await context.request.get("/gallery/" + slug)).text()).includes(
      "Local photo test",
    );
  assert.equal(await visible(), false);
  for (const action of ["publish", "withdraw"]) {
    const changed = await context.request.post("/api/cms", {
      headers: { origin: baseURL },
      data: { action, kind: "gallery", ...fixture },
    });
    assert.equal(changed.status(), 200);
    fixture.version = (await changed.json()).version;
    assert.equal(await visible(), action === "publish");
  }
  await page.goto("/admin/content/gallery");
  const tile = page.locator('.photoGrid a[href$="' + fixture.id + '"]');
  await expect(tile.locator("img")).toBeVisible();
  await page.screenshot({ path: "test-results/portal/gallery-1440.png" });
  await page.setViewportSize({ width: 390, height: 850 });
  await page.screenshot({ path: "test-results/portal/gallery-390.png" });
  await tile.click();
  page.once("dialog", (d) => d.dismiss());
  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(page.locator(".selectedPhoto")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(page.locator(".selectedPhoto")).toHaveCount(0);
  assert.equal(
    (
      await context.request.post("/api/cms", {
        headers: { origin: baseURL },
        data: { action: "trash", kind: "gallery", ...fixture },
      })
    ).status(),
    200,
  );
  assert.deepEqual(errors, []);
  console.log("Portal checks passed");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
  await app.close();
}
// Next's pooled SQL connections otherwise keep the standalone test running.
process.exit(process.exitCode || 0);
