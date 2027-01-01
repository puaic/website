import { test, expect } from "@playwright/test";

test("homepage chapters are distinct and gallery remains compact, responsive and cover-cropped", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  const chapters = page.locator(".homeFlow > .homeChapter");
  expect(await chapters.count()).toBeGreaterThan(2);
  await expect(chapters.locator(".chapterLabel")).toHaveCount(0);
  const topics = page.locator(".topics button");
  if (await topics.count()) {
    const numbers = await topics.locator("span").allTextContents();
    expect(numbers).toEqual(numbers.map((_, i) => String(i + 1)));
    expect(await topics.first().locator("span").evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
  }
  await expect(page.getByText("Project spotlight", { exact: true })).toHaveCount(0);
  const about = page.locator("#about"),
    areas = page.locator("#areas");
  if ((await about.count()) && (await areas.count())) {
    const colors = await Promise.all(
      [about, areas].map((x) =>
        x.evaluate((n) => getComputedStyle(n).backgroundColor),
      ),
    );
    expect(colors[0]).not.toBe(colors[1]);
  }
  // The local baseline may have no CMS album. Render one synthetic card
  // with the same public feed markup; no database, publishing or uploads.
  if (!(await page.locator("#gallery .article .banner").count())) {
    await page.locator(".homeFlow").evaluate((flow) => {
      const section = document.createElement("section");
      section.id = "gallery";
      section.className = "homeChapter";
      section.innerHTML =
        '<div class="between"><h2>Gallery</h2></div><div><article class="article"><div class="visual banner"><img src="/titanic.jpg" alt="Synthetic local preview" style="position:absolute;inset:0;width:100%;height:100%"></div><div><small>Event</small><h3>Sample album preview</h3><div class="actions"><a href="/gallery">Read more</a></div></div></article></div>';
      flow.insertBefore(section, flow.querySelector("#people"));
    });
  }
  for (const width of [320, 390, 760, 900, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      String(width),
    ).toBe(true);
    if (width <= 760) {
      const tiles = await page.locator(".atlasIndex a").evaluateAll(nodes =>
        nodes.map(n => ({ top: n.getBoundingClientRect().top, whiteSpace: getComputedStyle(n).whiteSpace, fits: n.scrollWidth <= n.clientWidth + 1 })));
      expect(new Set(tiles.map(t => t.top)).size).toBe(1);
      expect(tiles.every(t => t.whiteSpace === "nowrap" && t.fits)).toBe(true);
    }
    const photos = page.locator("#gallery .article .banner");
    for (const photo of await photos.all()) {
      const box = await photo.boundingBox();
      expect(box!.height).toBeLessThanOrEqual(width <= 760 ? 231 : 321);
      if (await photo.locator("img").count())
        await expect(photo.locator("img")).toHaveCSS("object-fit", "cover");
    }
    if (width === 390 || width === 1440)
      await page.screenshot({
        path: info.outputPath("homepage-" + width + ".png"),
        fullPage: true,
      });
  }
  // The gloss is CSS-only; it cannot block clicking a portrait and respects reduced motion.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/people");
  const card = page.locator(".person:has(.monogram.portrait)").first();
  if (await card.count()) {
    const portrait = card.locator(".monogram.portrait");
    expect(
      await portrait.evaluate(
        (n) => getComputedStyle(n, "::after").pointerEvents,
      ),
    ).toBe("none");
    expect(
      await portrait.evaluate(
        (n) => getComputedStyle(n, "::after").animationName,
      ),
    ).toBe("none");
    await card.click({ trial: true });
  }
  expect(errors).toEqual([]);
});
