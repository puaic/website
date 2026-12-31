import { test, expect } from "@playwright/test";

test("smooth anchor, immediate press and real navigation progress", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 800 });
  // Hold the navigation response so this check does not depend on network speed.
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/projects**", async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/");
  const root = page.locator("html");
  await expect(root).toHaveCSS("scroll-behavior", "smooth");
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.getByText("Back to top", { exact: false }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);

  const link = page.getByRole("link", { name: "Discover Our Projects" });
  try {
    await link.focus();
    await link.press("Enter");
    await expect(
      page.getByRole("progressbar", { name: "Loading page" }),
    ).toBeVisible();
    const logo = () => page.locator(".routeProgress").evaluate((el) => {
      const style = getComputedStyle(el, "::after");
      return [style.backgroundImage, style.opacity, style.animationName].join(" ");
    });
    await expect.poll(logo).toMatch(/icon\.png.* 1 .*logoTurn/);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(logo).not.toContain("logoTurn");
  } finally {
    release();
  }
  await expect(page).toHaveURL(/\/projects$/, { timeout: 30000 });
  await expect(page.locator(".routeProgress")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(root).toHaveCSS("scroll-behavior", "auto");
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.locator("header .mobile");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  expect(await menu.evaluate((el) => el.getAnimations().length)).toBe(0);
  await menu.click();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(
    await menu.evaluate((el) => {
      (el as HTMLElement).click();
      return el
        .getAnimations()
        .some(
          (a) =>
            a.effect instanceof KeyframeEffect &&
            a.effect
              .getKeyframes()
              .some((frame) => / 2px$/.test(String(frame.translate))),
        );
    }),
  ).toBe(true);
});
