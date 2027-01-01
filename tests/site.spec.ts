import { test, expect } from "@playwright/test";
const dev = !process.env.PRODUCTION_CHECK;
const admin = "/admin/events/demo-workshop";
const registration = "/events/demo-workshop/register";
const pages = [
  "/",
  "/people",
  "/events",
  "/events/titanic",
  "/membership",
  "/about",
  "/contact",
  "/credits",
  "/gallery",
  "/events/ai-horizons",
  "/events/first-ai-workshop",
  "/projects",
  ...(dev
    ? [
        registration,
        "/admin/dashboard",
        "/admin/members",
        admin + "/registrations",
      ]
    : []),
];
const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("404 (Not Found)"))
      errors.push(m.text().slice(0, 160));
  });
});
test.afterEach(() => expect(errors).toEqual([]));
test("responsive layouts and console", async ({ page }) => {
  for (const path of pages) {
    expect((await page.goto(path))?.status(), path).toBe(200);
    await page.locator("h1").waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [
      320, 360, 375, 390, 412, 430, 768, 900, 1024, 1280, 1440, 1920,
    ]) {
      await page.setViewportSize({
        width,
        height: width === 768 ? 390 : width === 900 ? 430 : 900,
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + width,
      ).toBe(true);
      if (!path.includes("admin")) {
        expect(
          await page.getByRole("button", { name: "Open menu" }).isVisible(),
        ).toBe(width <= 980);
        if (width > 980)
          expect(
            await page.evaluate(
              () =>
                document.querySelector("header nav")!.getBoundingClientRect()
                  .left >
                document.querySelector(".logo")!.getBoundingClientRect().right,
            ),
          ).toBeTruthy();
      }
    }
  }
});
test("site crawl, event metadata and legacy links", async ({
  page,
  request,
}) => {
  const paths = new Set([
    "/",
    "/events",
    "/events/titanic/confirmation",
    "/events/titanic/register",
  ]);
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    if (!response.headers()["content-type"].includes("text/html")) continue;
    const html = await response.text();
    for (const [, href] of html.matchAll(/<a [^>]*?href="(\/[^"]*)"/g))
      paths.add(href.split("#")[0]);
  }
  expect(paths.size).toBeGreaterThan(15);
  for (const file of [
    "index",
    "vision",
    "history",
    "joinUs",
    "panelMem",
    "dev",
    "thanks",
    "upcoming",
    "past",
    "contact",
  ]) {
    const res = await request.get("/" + file + ".html");
    expect(res.status(), file).toBe(200);
    expect(res.url()).not.toContain(".html");
  }
  for (const url of ["/news", "/news.html", "/news/meet-the-committee"]) {
    expect((await request.get(url)).status()).toBe(404);
  }
  await page.goto("/");
  await expect(page.locator('header a[href="/news"], footer a[href="/news"]')).toHaveCount(0);
  await page.goto("/events/titanic");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    /Titanic/,
  );
  await expect(page.getByText("Registration closed")).toBeVisible();
});
test("navigation, interests and filtering", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  await page.getByRole("button", { name: "Join", exact: true }).click();
  await expect(page.locator("#more")).toBeVisible();
  await expect(page.getByRole("link", { name: "Membership Benefits" })).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(page.locator("#more")).toBeHidden();
  await page.getByRole("button", { name: /Computer vision/ }).click();
  await expect(
    page.getByText("How does a computer read an image?"),
  ).toBeVisible();
  await page.setViewportSize({ width: 375, height: 800 });
  await page.getByLabel("Open menu").click();
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Open menu")).toBeFocused();
  await page.getByLabel("Open menu").click();
  await page.locator("header nav").getByText("Events", { exact: true }).click();
  await page.getByLabel("Search events").fill("titanic");
  await expect(page.locator(".eventRow")).toHaveCount(1);
  await page.getByRole("combobox", { name: "Status" }).selectOption("Upcoming");
  await expect(page.getByText(/No matching events/)).toBeVisible();
  await page.getByText("Clear filters").click();
  await expect(page.locator(".eventRow")).toHaveCount(3);
});
test("production boundaries or local-only form", async ({ page, request }) => {
  if (!dev) {
    for (const path of [
      "/admin",
      "/admin/login",
      "/admin/members",
      "/admin/dashboard",
      admin + "/form",
      registration,
      "/events/demo-workshop",
    ])
      expect((await request.get(path)).status(), path).toBe(404);
    return;
  }
  await page.goto(registration);
  const writes: string[] = [];
  page.on("request", (req) => {
    if (req.method() !== "GET" && !req.url().includes("__next"))
      writes.push(req.method());
  });
  await page.getByText("Check answers").click();
  await expect(page.locator("#name")).toBeFocused();
  await page.locator("#name").fill("Test Example");
  await page.locator("#email").fill("demo@test.example");
  await page.getByLabel("Beginner").check();
  await page.getByLabel("I agree").check();
  await page.getByText("Check answers").click();
  await expect(page.getByText(/Preview validated/)).toBeVisible();
  expect(writes).toEqual([]);
  await page.getByLabel("Preview state").selectOption("Fully booked");
  await expect(page.getByText(/All places have been filled/)).toBeVisible();
  await page.goto(admin + "/form");
  await page.getByText("Add field").click();
  await page.getByText("Preview form").click();
  await expect(page.getByLabel("New question")).toBeVisible();
});
test("hero automatically animates without a pause button and respects reduced motion", async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await page.waitForSelector("canvas.live");
    await expect(page.locator(".sculpture button")).toHaveCount(0);
    expect(await page.locator(".hero").evaluate(el => getComputedStyle(el, "::before").backgroundImage)).not.toContain("flux.svg");
    const canvas = page.locator(".sculpture canvas");
    const frame = () => canvas.evaluate(el => (el as HTMLCanvasElement).toDataURL());
    const first = await frame();
    await expect.poll(frame).not.toBe(first);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(200);
    const still = await frame();
    await page.waitForTimeout(200);
    expect(await frame()).toBe(still);
  }
});

test("compact footer retains club links and developer credit", async ({ page }) => {
  await page.goto("/");
  for (const width of [1440, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const footer = page.locator("footer");
    await expect(footer.locator(".imprint, .logo")).toHaveCount(0);
    const brand = footer.locator(".footerBrand");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(brand.locator(".footerLetter")).toHaveCount(5);
    expect(await brand.locator(".footerLetter").first().evaluate(el => getComputedStyle(el, "::after").animationName)).toBe("footer-letter-build");
    await expect(brand).toBeVisible();
    expect(await brand.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeLessThanOrEqual(width >= 981 ? 96 : 74);
    if (width >= 981) expect(await brand.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThan(74);
    await expect(footer.getByRole("link", { name: "Developer" })).toHaveAttribute("href", "https://www.golammonayem.com/");
    for (const name of ["About", "People", "Projects", "Gallery", "Contact", "Back to top"])
      await expect(footer.getByRole("link", { name })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width === 1440) {
      expect((await footer.boundingBox())!.height).toBeLessThan(420);
    }
  }
});

test("retired club sections are gone and Join leads to useful membership content", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('header a[href="/gallery"]')).toBeVisible();
  await expect(page.locator('a[href="/research"], a[href="/history"], #research, #history')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const join = page.getByRole("button", { name: "Join", exact: true });
  expect(await join.evaluate(el => getComputedStyle(el, "::before").animationName)).toBe("join-button-sheen");
  await join.click();
  await expect(page.locator("#more a")).toHaveCount(3);
  await page.locator("#more").getByRole("link", { name: "Membership Benefits" }).click();
  await expect(page).toHaveURL(/membership#benefits$/);
  await expect(page.getByRole("heading", { name: "Make AI part of your university experience" })).toBeVisible();
  await expect(page.locator(".benefitList li")).toHaveCount(4);
  for (const [from, to] of [["/research", "/projects"], ["/research/example", "/projects"], ["/history", "/about"], ["/history.html", "/about"]]) {
    const result = await request.get(from);
    expect(new URL(result.url()).pathname).toBe(to);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toMatch(/<loc>[^<]*\/(?:research|history)(?:\/|<)/);
  for (const width of [320, 390, 900, 981, 1024, 1440]) {
    await page.setViewportSize({width, height: 900});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width > 980) {
      expect(await page.evaluate(() => {
        const nav = document.querySelector("header nav")!.getBoundingClientRect();
        const logo = document.querySelector("header .logo")!.getBoundingClientRect();
        return nav.left >= logo.right && nav.right <= innerWidth;
      })).toBe(true);
    }
  }
});

test("About tells a readable club story and topic illustrations show real examples", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: "Why we exist" })).toBeVisible();
  const aboutPhoto = page.locator(".aboutPhoto img");
  if (await aboutPhoto.count()) await expect(aboutPhoto).toHaveCSS("object-fit", "cover");
  await expect(page.getByRole("heading", { name: "What we do" })).toBeVisible();
  await expect(page.locator(".aboutActivities article")).toHaveCount(4);
  await expect(page.locator(".aboutStructure article")).toHaveCount(5);
  await page.getByText("Read all club objectives", { exact: true }).click();
  await expect(page.locator(".aboutObjectiveList > div")).toHaveCount(10);
  for (const width of [320, 390, 900, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.goto("/");
  const topic = page.locator(".topics");
  await expect(topic.locator(".topicSteps")).toContainText("Example data");
  await topic.getByRole("button", { name: "Computer vision" }).click();
  await expect(topic.locator(".topicSteps")).toContainText("Camera image");
  await expect(topic.locator(".topicSteps")).toContainText("Recognize objects");
});
