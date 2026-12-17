import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, expect } from "@playwright/test";
import { encode } from "next-auth/jwt";
import { mkdir } from "node:fs/promises";
test("local CMS publication boundary, recovery, access, inbox and browser", async () => {
  const url = new URL(process.env.DATABASE_URL!),
    base = process.env.AUTH_URL!;
  assert.ok(
    !process.env.VERCEL &&
      url.hostname === "localhost" &&
      url.pathname === "/puaic_test" &&
      url.username === "local_app" &&
      /^http:\/\/127\.0\.0\.1:\d+$/.test(base) &&
      process.env.CMS_ENABLED === "1",
  );
  assert.equal(process.env.ADMIN_EMAILS, "operator@example.invalid");
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const a = await b.newContext({ baseURL: base, reducedMotion: "reduce" }),
      guest = await b.newContext({ baseURL: base });
    const session = async (fresh: boolean) => {
      const salt = "authjs.session-token",
        value = await encode({
          secret: process.env.AUTH_SECRET!,
          salt,
          token: {
            email: "operator@example.invalid",
            signedAt: Date.now(),
            freshAt: fresh ? Date.now() : 0,
            sub: randomUUID(),
          },
          maxAge: 600,
        });
      await a.addCookies([
        { name: salt, value, url: base, httpOnly: true, sameSite: "Lax" },
      ]);
    };
    const headers = { origin: base },
      slug = "local-" + randomUUID(),
      data = {
        slug,
        title: "Local article",
        summary: "Synthetic draft",
        body: "<script>throw Error()</script>",
      };
    const post = (body: object, path = "/api/cms") =>
      a.request.post(path, { data: body, headers });
    const save = { action: "save", version: 0, kind: "news", data };
    assert.equal((await post(save)).status(), 401);
    await session(false);
    assert.equal(
      (
        await post(
          {
            action: "list",
            slug: "demo",
            filter: "",
            page: 0,
            query: "",
            format: "xlsx",
          },
          "/api/admin",
        )
      ).status(),
      403,
    );
    const access = {
      action: "access",
      email: "operator@example.invalid",
      enabled: false,
      role: "owner",
    };
    assert.equal((await post(access, "/api/desk")).status(), 403);
    await session(true);
    assert.equal((await post(access, "/api/desk")).status(), 400);
    assert.equal(
      (
        await post({ ...save, data: { ...data, url: "javascript:alert(1)" } })
      ).status(),
      400,
    );
    const r = await post(save);
    assert.equal(r.status(), 200);
    const { id } = await r.json();
    const page = await a.newPage(),
      errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.name));
    const path = "/news/" + slug,
      preview = "/admin/preview/" + id;
    await page.goto("/admin/content/news/" + id);
    await expect(
      page.getByText("Content preview", { exact: false }),
    ).toBeVisible();
    await mkdir("test-results/cms", { recursive: true });
    for (const width of [320, 390, 768, 900, 1440]) {
      await page.setViewportSize({ width, height: 940 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "CMS editor overflow " + width,
      );
      if ([390, 1440].includes(width))
        await page.screenshot({
          path: "test-results/cms/editor" + width + ".png",
        });
    }
    await page.goto(preview);
    await expect(page.getByRole("heading", { name: data.title })).toBeVisible();
    assert.ok(
      !(await (await guest.request.get(preview)).text()).includes(data.summary),
    );
    const check = async (visible: boolean) => {
      const r = await guest.request.get(path),
        html = await r.text();
      assert.equal(html.includes(data.summary), visible);
      assert.equal(
        (await (await guest.request.get("/sitemap.xml")).text()).includes(path),
        visible,
      );
    };
    await check(false);
    const go = (action: string, version: number, extra: object = {}) =>
      post({ kind: "news", id, action, version, ...extra });
    const results = await Promise.all([go("publish", 1), go("publish", 1)]);
    assert.deepEqual(results.map((r) => r.status()).sort(), [200, 409]);
    await check(true);
    const alt = { ...data, title: "New draft", summary: "Not yet live" };
    assert.equal((await go("save", 2, { data: alt })).status(), 200);
    await check(true);
    assert.equal((await go("trash", 3)).status(), 200);
    await check(false);
    assert.equal((await go("restore", 4, { revision: 1 })).status(), 200);
    await check(false);
    assert.equal((await go("publish", 5)).status(), 200);
    await check(true);
    assert.equal((await go("trash", 6)).status(), 200);
    const message = {
      name: "QA",
      email: "test@example.invalid",
      subject: "Private QA",
      message: slug,
      answers: [],
      questions: "",
      website: "",
      consent: true,
    };
    assert.equal(
      (
        await guest.request.post("/api/inbox", { headers, data: message })
      ).status(),
      201,
    );
    assert.ok(
      !(await (await guest.request.get("/contact")).text()).includes(slug),
    );
    await page.goto("/admin/inbox/contact");
    await expect(page.getByText(slug, { exact: true })).toHaveCount(1);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
});
