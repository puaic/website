import { test, expect } from "@playwright/test";
import jsQR from "jsqr";
import { readFile } from "node:fs/promises";
import { profiles, people, initials, profilePath } from "../lib/people";
const origin = "https://puaic-website.vercel.app";
const roster = [
  "Professor Dr. Mir Mohammad Azad",
  "Md. Minhazul Alam",
  "Mostofa Kamal Sagor",
  "Wahid Al Azad Navid",
  "Rakesh Debnath",
  "Golam Monayem",
  "Md. Anwar Hossen",
  "Md. Rasheduzzaman",
  "Waziha Tasnim",
  "Nurjahan Akther Mithe",
  "Maliha Mafroza Sara",
  "Shahanaj Akter Mim",
  "Nishat Jahan Nadia",
  "Mita Rani Sutradhar",
  "Sintheya Rahaman",
  "Md. Abidullah",
  "Monjurul Islam",
];
test("the published roster matches the approved appointments", async ({
  page,
}) => {
  expect(people.map((p) => p.fullName)).toEqual(roster);
  expect(profiles.map((p) => p.clubRole)).toEqual([
    "Advisor",
    "Moderator",
    ...Array(3).fill("Co-Moderator"),
    "President",
    "Vice President",
    "General Secretary",
    "Treasurer",
    "Joint Secretary",
    ...Array(7).fill("Panel Member"),
  ]);
  expect(new Set(profiles.map((p) => p.slug)).size).toBe(17);
  expect(initials(roster[5])).toBe("GM");
  expect(initials(roster[6])).toBe("AH");
  await page.goto("/people");
  await expect(page.locator(".person h3")).toHaveText(roster);
  for (const [i, row] of profiles.entries()) {
    const card = page.locator(".person").nth(i);
    await expect(card).toHaveAttribute("href", profilePath(row));
    expect(await card.locator("a,button").count()).toBe(0);
    await card.click({ trial: true });
  }
  expect((await page.request.get("/people/not-a-member")).status()).toBe(404);
});
test("direct loads, refresh, profile navigation, canonical sharing and offline QR decoding", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 200));
  });
  for (const [i, p] of profiles.entries()) {
    const path = profilePath(p),
      canonical = origin + path;
    expect((await page.goto(path))?.status()).toBe(200);
    expect((await page.reload())?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText(p.fullName);
    await expect(page.locator(".appointment")).toHaveText(p.clubRole);
    await expect(page.locator(".identity .eyebrow")).toContainText("2026–2027");
    if (i < 5)
      await expect(page.locator(".identity .academic")).toContainText(
        "Department of Computer Science & Engineering",
      );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      canonical,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      canonical,
    );
    expect(await page.locator("main").innerText()).not.toMatch(
      /student id|\b01\d{9}|to be confirmed|coming soon/i,
    );
    expect(await page.locator(".profileBody section,canvas").count()).toBe(0);
    await page.getByRole("button", { name: "Copy link" }).click();
    await expect(page.getByRole("status")).toHaveText("Profile link copied.");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      canonical,
    );
    const pending = page.waitForEvent("download");
    await page.getByText("Download QR").click();
    const download = await pending;
    const data = (await readFile(await download.path())).toString("base64");
    const pixels = await page.evaluate(async (data) => {
      const img = new Image();
      img.src = "data:image/png;base64," + data;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const c = canvas.getContext("2d")!;
      c.drawImage(img, 0, 0, 256, 256);
      return Array.from(c.getImageData(0, 0, 256, 256).data);
    }, data);
    expect(jsQR(new Uint8ClampedArray(pixels), 256, 256)?.data).toBe(canonical);
    await expect(page.locator(".siblings a").last()).toHaveAttribute(
      "href",
      profilePath(profiles[(i + 1) % 17]),
    );
    await expect(page.locator(".siblings a").first()).toHaveAttribute(
      "href",
      profilePath(profiles.at(i - 1)!),
    );
  }
  expect(errors).toEqual([]);
  await page.locator(".siblings a").last().click();
  await expect(page.locator("h1")).toHaveText(roster[0]);
  await page.getByText("Return to section").click();
  await expect(page.locator("#advisory-panel")).toBeInViewport();
});
test("profile layouts from mobile through wide desktop", async ({ page }) => {
  for (const i of [0, 1, 3, 5, 6, 8, 9, 10, 15]) {
    await page.goto(profilePath(profiles[i]));
    await page.locator("h1").waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [
      320, 360, 375, 390, 412, 430, 768, 900, 1024, 1280, 1440, 1920,
    ]) {
      await page.setViewportSize({
        width,
        height: width === 768 ? 360 : width === 900 ? 412 : 840,
      });
      expect(
        await page.evaluate(() => {
          const rect = (s: string) =>
            document.querySelector(s)!.getBoundingClientRect();
          const h = rect("h1"),
            m = rect(".identity .monogram"),
            frame = rect(".identity");
          return (
            document.documentElement.scrollWidth <= innerWidth &&
            Math.abs(m.width / m.height - 0.8) < 0.02 &&
            h.right <= frame.right &&
            h.left >= frame.left &&
            (h.top >= m.bottom || h.left >= m.right || m.left >= h.right)
          );
        }),
        profiles[i].slug + " " + width,
      ).toBe(true);
    }
  }
});
test("no canvas fallback remains usable and photos fail safely", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: () => null,
    });
  });
  await page.route("**/_next/image**", (r) => r.abort());
  await page.goto("/");
  await expect(page.locator(".field")).toHaveCSS(
    "background-image",
    /neural.webp/,
  );
  await expect(page.locator("header .fallback")).toHaveText("PUAIC");
  await page.getByText("Discover Our Projects").click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Projects");
  await page.locator(".project").scrollIntoViewIfNeeded();
  await expect(page.locator(".project .fallback")).toBeVisible();
});

test("committee editing stays local and invalid links are rejected", async ({
  page,
  request,
}) => {
  expect((await request.get("/events/not-an-event")).status()).toBe(404);
  if (process.env.PRODUCTION_CHECK) return;
  await page.goto("/admin/members");
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  await expect(page.getByLabel("Public name")).toHaveValue(roster[0]);
  await page.getByLabel("Public name").fill("Demo Example");
  await page.getByText("Apply local preview").click();
  await expect(page.getByText("Demo Example")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Demo Example")).toHaveCount(0);
});
