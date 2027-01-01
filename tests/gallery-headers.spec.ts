import { test, expect } from "@playwright/test";

test("interior page headings are compact and contain no disconnected artwork", async ({ page }) => {
  for (const path of ["/people", "/events", "/projects", "/gallery", "/contact", "/membership", "/verify"]) {
    await page.goto(path);
    const intro = page.locator(".pageHeading");
    await expect(intro.locator("h1")).toBeVisible();
    await expect(page.locator(".atlasPlate")).toHaveCount(0);
    for (const width of [1440, 900, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const box = await intro.boundingBox();
      expect(box!.height, path + " " + width).toBeLessThan(360);
      expect(await intro.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      await expect(intro).toHaveCSS("background-image", /linear-gradient/);
    }
  }
  await page.goto("/verify");
  const panel = page.locator(".verifyPanels > .panel").first();
  await expect(panel).not.toHaveCSS("box-shadow", "none");
  await expect(panel.locator("input")).toHaveCSS("border-top-color", "rgb(95, 117, 157)");
  await page.goto("/about");
  await expect(page.locator(".aboutIntro")).toBeVisible();
});

test("gallery images follow an even row-major grid and the full image opens in order", async ({ page }) => {
  await page.goto("/gallery");
  // Local CMS fallback can have no photos. Exercise the same production CSS with
  // an in-browser-only layout fixture rather than creating data in the database.
  const hasPhotos = await page.locator(".album .photos button").count() > 0;
  if (!hasPhotos) {
    // Wait for the React tree to hydrate before adding the isolated CSS fixture.
    await page.locator("header .languageSwitch").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    await page.locator("header .languageSwitch").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.locator(".atlas main").evaluate(el => {
      const album = document.createElement("section");
      album.className = "album";
      album.innerHTML = '<h2>Layout fixture</h2><div class="photos">' + '<button type="button">Photo</button>'.repeat(5) + '</div>';
      el.appendChild(album);
    });
  }
  const photos = page.locator(".album .photos").first();
  const buttons = photos.locator("button");
  for (const width of [1440, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const boxes = await buttons.evaluateAll(nodes => nodes.map(n => {
      const { x, y, width, height } = n.getBoundingClientRect();
      return { x, y, width, height };
    }));
    for (const b of boxes) {
      expect(Math.abs(b.width - boxes[0].width)).toBeLessThan(1);
      expect(Math.abs(b.height - boxes[0].height)).toBeLessThan(1);
      expect(Math.abs(b.width / b.height - 4 / 3)).toBeLessThan(0.02);
    }
    if (boxes.length > 1) expect(boxes[0].y).toBe(boxes[1].y);
    if (boxes.length > 2) {
      if (width > 980) expect(boxes[0].y).toBe(boxes[2].y);
      else expect(boxes[2].y).toBeGreaterThan(boxes[0].y);
    }
    expect(await photos.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  }
  if (hasPhotos) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(buttons.first().locator("img")).toHaveCSS("object-fit", "cover");
    const alt = await buttons.first().locator("img").getAttribute("alt");
    await buttons.first().click();
    const viewer = page.locator(".atlasViewer[open]");
    await expect(viewer).toBeVisible();
    await expect(viewer.locator(".enlarge img")).toHaveAttribute("alt", alt!);
    await expect(viewer.locator(".enlarge img")).toHaveCSS("object-fit", "contain");
    if (await buttons.count() > 1) {
      const second = await buttons.nth(1).locator("img").getAttribute("alt");
      await viewer.getByRole("button", { name: "Next" }).click();
      await expect(viewer.locator(".enlarge img")).toHaveAttribute("alt", second!);
    }
    await viewer.getByRole("button", { name: "Close" }).click();
    await expect(viewer).toHaveCount(0);
  }
});
