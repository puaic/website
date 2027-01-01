import { randomBytes, createHash } from "node:crypto";
import sharp from "sharp";
import assert from "node:assert/strict";
import { expect, type Page } from "@playwright/test";

export async function isolateMedia() {
  assert.equal(new URL(process.env.DATABASE_URL!).pathname, "/puaic_test");
  assert.equal(new URL(process.env.DATABASE_URL!).hostname, "localhost");
  assert(!process.env.VERCEL);
  const cloud = "isolated-test";
  process.env.MEDIA_SCOPE = "development";
  process.env.MEDIA_CLOUD = cloud;
  process.env.MEDIA_KEY = randomBytes(12).toString("hex");
  process.env.MEDIA_SECRET = randomBytes(32).toString("hex");
  const original = globalThis.fetch;
  const image = await sharp({
    create: { width: 320, height: 400, channels: 3, background: "#4174ab" },
  })
    .composite([
      {
        input: Buffer.from(
          '<svg width="320" height="400"><circle cx="160" cy="140" r="75" fill="#addeed"/><circle cx="160" cy="365" r="140" fill="#addeed"/></svg>',
        ),
      },
    ])
    .webp()
    .toBuffer();
  const resource = {
    asset_id: randomBytes(16).toString("hex"),
    public_id: "raw-" + randomBytes(5).toString("hex"),
    asset_folder: "puaic/committee",
    format: "jpg",
    type: "upload",
    resource_type: "image",
    width: 120,
    height: 160,
    bytes: 2048,
    version: 1,
    display_name: "Imported fixture",
  };
  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.startsWith("https://res.cloudinary.com/" + cloud + "/")) {
      assert.match(url, /c_limit,w_(240|480|960|1600),q_auto/);
      return new Response(new Uint8Array(image), {
        headers: { "Content-Type": "image/webp" },
      });
    }
    if (!url.startsWith("https://api.cloudinary.com/"))
      return original(input, init);
    assert(url.startsWith("https://api.cloudinary.com/v1_1/" + cloud + "/"));
    if (url.endsWith("/resources/search")) {
      assert.equal(init?.method, "POST");
      assert(
        JSON.parse(String(init?.body)).expression.includes(
          "asset_folder:puaic/*",
        ),
      );
      assert(new Headers(init?.headers).has("authorization"));
      return Response.json({
        resources: [
          resource,
          {
            ...resource,
            asset_id: "b".repeat(32),
            public_id: "sample",
            asset_folder: "samples",
          },
        ],
      });
    }
    assert(url.endsWith("/image/upload"));
    const f = init?.body as FormData;
    const file = f.get("file") as Blob;
    assert(file.size > 0 && file.size <= 3_000_000);
    assert.equal(file.type, "image/webp");
    assert.equal(f.get("type"), "authenticated");
    assert.equal(f.get("asset_folder"), "puaic/development");
    const signed = [
      "asset_folder",
      "overwrite",
      "public_id",
      "timestamp",
      "type",
    ]
      .map((k) => k + "=" + f.get(k))
      .join("&");
    assert(
      f.get("signature") ===
        createHash("sha256")
          .update(signed + process.env.MEDIA_SECRET)
          .digest("hex"),
    );
    return Response.json({
      type: "authenticated",
      asset_id: randomBytes(16).toString("hex"),
      public_id: f.get("public_id"),
      format: "webp",
      version: 1,
      resource_type: "image",
    });
  };
}
export async function photo(name: string, color: string) {
  return {
    name: name + ".png",
    mimeType: "image/png",
    buffer: await sharp({
      create: { width: 320, height: 400, channels: 3, background: color },
    })
      .png()
      .toBuffer(),
  };
}
export async function checkPortrait(page: Page) {
  await page.goto("/admin/media", {
    waitUntil: "domcontentloaded",
    timeout: 30000,
  });
  for (const count of [1, 0]) {
    await page.getByRole("button", { name: "Sync from Cloudinary" }).click();
    await expect(
      page.getByText(count + " new photos saved.", { exact: false }),
    ).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 840 });
  await page.goto("/admin/content/people/new");
  await page.getByLabel("Full name").fill("Local media fixture");
  const big = await sharp(randomBytes(1400 * 1200 * 3), {
    raw: { width: 1400, height: 1200, channels: 3 },
  })
    .png()
    .toBuffer();
  assert(big.length > 3_000_000);
  const sent = page.waitForRequest(
    (r) => r.url().endsWith("/api/media") && r.method() === "POST",
  );
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: "large.png", mimeType: "image/png", buffer: big });
  const req = await sent;
  assert.equal(req.headers()["content-type"], "image/webp");
  const sentBytes = Number(await req.headerValue("content-length"));
  assert(sentBytes > 0 && sentBytes <= 3_000_000);
  console.log(
    "Photo bytes before and after compression",
    big.length,
    sentBytes,
  );
  await expect(page.locator(".profileSample img")).toHaveCount(1);
  await page.getByText("Crop to portrait before upload").click();
  await page
    .locator('input[type="file"]')
    .setInputFiles(await photo("portrait", "#ae7711"));
  const firstPhoto = await page
    .locator(".profileSample img")
    .getAttribute("src");
  await page.getByRole("button", { name: "Apply crop" }).click();
  await expect(page.locator(".profileSample img")).not.toHaveAttribute(
    "src",
    firstPhoto!,
  );
  await expect(
    page.locator(".focusZoom").getByRole("button", { name: "Zoom in" }),
  ).toBeEnabled();
  const portrait = page.locator(".profileSample img");
  await expect(portrait).toHaveAttribute("src", /\/api\/media\//);
  await portrait.scrollIntoViewIfNeeded();
  await expect
    .poll(() => portrait.evaluate((i) => (i as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  const surface = page.locator(".focusSurface");
  await expect(surface.locator("img")).toHaveJSProperty("complete", true);
  await surface.click({ trial: true });
  const box = (await surface.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.75);
  await page.mouse.up();
  await expect(portrait).toHaveCSS("object-position", "25% 75%");
  await surface.press("ArrowRight");
  await expect(portrait).toHaveCSS("object-position", "26% 75%");
  await expect(portrait).toHaveCSS("transform", "matrix(1.1, 0, 0, 1.1, 0, 0)");
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 840 });
    await page
      .locator(".portraitEditor")
      .screenshot({ path: `test-results/portal/focus-${width}.png` });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await page
    .locator(".focusZoom")
    .getByRole("button", { name: "Reset" })
    .click();
  await expect(portrait).toHaveCSS("object-position", "50% 35%");
  await expect(portrait).toHaveCSS("transform", "none");
  await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await expect(page.locator(".focusZoom")).toContainText("110%");
  await surface.press("ArrowDown");
  await page
    .locator(".profileSample")
    .screenshot({ path: "test-results/portal/card-mobile.png" });
  await page.getByRole("button", { name: "Choose saved photos" }).click();
  await page
    .locator(".pickGrid button")
    .filter({ hasText: "Imported fixture" })
    .first()
    .click();
  await expect(
    page.getByLabel("Image description", { exact: true }),
  ).toHaveValue("Imported fixture");
  await expect(portrait).toHaveCSS("object-position", "50% 35%");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(portrait).toHaveCount(0);
  console.log(
    "Isolated sync, deduplication, crop, mobile portrait replacement and unlink passed",
  );
}
