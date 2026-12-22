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
    create: { width: 40, height: 40, channels: 3, background: "#4174ab" },
  })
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
    if (url.includes("/resources/search?")) {
      assert.equal(init?.method, "GET");
      assert(
        new URL(url).searchParams
          .get("expression")
          ?.includes("asset_folder:puaic/*"),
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
  await page.getByText("Crop to portrait before upload").click();
  await page
    .locator('input[type="file"]')
    .setInputFiles(await photo("portrait", "#ae7711"));
  await page.getByRole("button", { name: "Apply crop" }).click();
  const portrait = page.locator(".profileSample img");
  await expect(portrait).toHaveAttribute("src", /\/api\/media\//);
  await portrait.scrollIntoViewIfNeeded();
  await expect
    .poll(() => portrait.evaluate((i) => (i as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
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
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(portrait).toHaveCount(0);
  console.log(
    "Isolated sync, deduplication, crop, mobile portrait replacement and unlink passed",
  );
}
