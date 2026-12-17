import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { encode } from "next-auth/jwt";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";

test("isolated browser workflow with test-only Auth.js sessions", async () => {
  const base = process.env.AUTH_URL!;
  const url = new URL(process.env.DATABASE_URL!);
  assert.ok(
    !process.env.VERCEL &&
      url.hostname === "localhost" &&
      url.pathname === "/puaic_test" &&
      /^http:\/\/127\.0\.0\.1:\d+$/.test(base),
  );
  assert.equal(process.env.ADMIN_EMAILS, "operator@example.invalid");
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const context = await b.newContext({
      baseURL: base,
      viewport: { width: 1440, height: 970 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.name));
    const dir = "test-results/workspace/";
    await mkdir(dir, { recursive: true });
    const check = async (name: string, shot = true) => {
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 360, 390, 430, 768, 900, 1280, 1440]) {
        await page.setViewportSize({ width, height: 940 });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          name + " " + width,
        );
        if (shot && [390, 1440].includes(width))
          await page.screenshot({ path: dir + name + width + ".png" });
      }
    };
    await page.goto("/admin");
    await expect(page.getByText("Continue with Google")).toBeVisible();
    await check("login");
    // Stop at Google's boundary. No test credentials are sent to Google.
    const authRequest = page.waitForRequest(
      (request) => new URL(request.url()).hostname === "accounts.google.com",
      { timeout: 15000 },
    );
    await page.route("https://accounts.google.com/**", (route) =>
      route.fulfill({ body: "Test redirect captured" }),
    );
    await page.getByText("Continue with Google").click();
    const destination = new URL((await authRequest).url());
    assert.equal(
      destination.searchParams.get("redirect_uri"),
      base + "/api/auth/callback/google",
    );
    assert.ok(
      ["state", "nonce", "code_challenge"].every((name) =>
        destination.searchParams.has(name),
      ),
    );
    await page.goto("/admin");
    const call = () =>
      context.request.post("/api/admin", {
        data: {
          action: "list",
          slug: "fixture",
          filter: "",
          query: "",
          page: 0,
        },
        headers: { origin: base },
      });
    assert.equal((await call()).status(), 401);
    const salt = "authjs.session-token";
    async function session(email: string) {
      const value = await encode({
        secret: process.env.AUTH_SECRET!,
        salt,
        token: {
          email,
          sub: randomUUID(),
          signedAt: Date.now(),
          freshAt: Date.now(),
        },
        maxAge: 600,
      });
      await context.addCookies([
        { url: base, name: salt, value, httpOnly: true, sameSite: "Lax" },
      ]);
    }
    await session("outsider@example.invalid");
    assert.equal((await call()).status(), 401);
    await session("operator@example.invalid");
    assert.equal(
      (
        await context.request.post("/api/admin", {
          headers: { origin: "https://other.example.invalid" },
          data: {},
        })
      ).status(),
      403,
    );
    await page.goto("/admin");
    await expect(page.getByText("Event overview")).toBeVisible();
    await check("overview");
    await page.getByText("New event").click();
    await page.getByLabel("Title").waitFor();
    await check("editor");
    const slugField = page.locator("input[name=slug]");
    await page.getByLabel("Title").fill("Machine Learning Bootcamp 2026");
    await expect(slugField).toHaveValue("machine-learning-bootcamp-2026");
    await slugField.fill("custom-link");
    await page.getByLabel("Title").fill("New title");
    await expect(slugField).toHaveValue("custom-link");
    await slugField.clear();
    await slugField.blur();
    await expect(slugField).toHaveValue("new-title");
    const slug = "qa-" + randomUUID();
    for (const [name, value] of Object.entries({
      title: "Local event test",
      slug,
      venue: "Test venue",
      description: "Registration workflow check",
      capacity: "2",
    }))
      await page.locator('form [name="' + name + '"]').fill(value);
    const now = Date.now();
    for (const [key, h] of Object.entries({
      start: 48,
      end: 49,
      opens: -24,
      deadline: 46,
    })) {
      await page
        .locator('form [name="' + key + '"]')
        .fill(new Date(now + (h + 6) * 3600000).toISOString().slice(0, 16));
    }
    await page.getByText("Add question").click();
    await page
      .getByLabel("Question", { exact: true })
      .fill("What would you like to learn?");
    await page.locator("form [name=stage]").selectOption("published");
    const saved = page.waitForResponse((r) => r.url().endsWith("/api/admin"));
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Save event" }).click();
    assert.equal((await saved).status(), 200);
    await page.waitForURL(base + "/admin");
    const row = page
      .locator(".opRow")
      .filter({ has: page.locator('[href*="' + slug + '"]') });
    const qr = page.waitForEvent("download");
    await row.getByText("QR code").click();
    assert.equal((await qr).suggestedFilename(), slug + "-registration.png");
    const guest = await b.newPage({
      baseURL: base,
      viewport: { width: 390, height: 844 },
    });
    await guest.goto("/events");
    await guest.locator('a[href="/events/' + slug + '"]').click();
    await guest.getByText("Register for this event").click();
    await expect(
      guest.getByText("Event registration", { exact: true }),
    ).toBeVisible();
    await guest.getByLabel(/Full name/).fill("Local Example");
    await guest.getByLabel(/Email address/).fill("test@example.invalid");
    await guest.getByLabel(/What would/).fill("=2+2");
    await guest.getByLabel("I agree", { exact: true }).check();
    await guest.getByRole("button", { name: "Submit registration" }).click();
    await expect(guest.getByText("Registration received")).toBeVisible();
    await guest.reload();
    await expect(guest.getByText("Registration received")).toHaveCount(0);
    await guest.getByLabel(/Full name/).fill("Local Example");
    await guest.getByLabel(/Email address/).fill("test@example.invalid");
    await guest.getByLabel("I agree", { exact: true }).check();
    await guest.getByRole("button", { name: "Submit registration" }).click();
    await expect(guest.getByText(/already exists/)).toBeVisible();
    await row.getByText(/Participants/).click();
    await page.getByRole("heading", { name: "Local Example" }).waitFor();
    await check("participants", false);
    await page.getByLabel("Search registrations").fill("example");
    const filtered = page.waitForResponse((r) =>
      r.url().endsWith("/api/admin"),
    );
    await page.getByRole("button", { name: "Search" }).click();
    await filtered;
    await page.getByText("View answers").click();
    await expect(page.getByText("=2+2")).toBeVisible();
    for (const f of ["Excel", "CSV"]) {
      const done = page.waitForEvent("download");
      await page.getByText(f, { exact: true }).click();
      const file = await done;
      assert.ok(
        file.suggestedFilename().endsWith(f === "Excel" ? ".xlsx" : ".csv"),
      );
      await file.saveAs(dir + "test." + (f === "Excel" ? "xlsx" : "csv"));
    }
    page.on("dialog", (d) => d.accept());
    await page.getByText("Approve", { exact: true }).click();
    await expect(page.locator(".opRow small")).toHaveText("approved");
    await page.goto("/admin/events/" + slug + "/edit");
    await page.getByLabel("Title").fill("Updated title");
    await expect(slugField).toHaveValue(slug);
    await expect(slugField).not.toBeEditable();
    await page.locator("form [name=stage]").selectOption("archived");
    await page.getByRole("button", { name: "Save event" }).click();
    await page.waitForURL(base + "/admin");
    await guest.reload();
    await expect(guest.getByText("Registration closed")).toBeVisible();
    await page.getByText("Sign out").click();
    await expect(page.getByText("Continue with Google")).toBeVisible();
    assert.equal((await call()).status(), 401);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
});
