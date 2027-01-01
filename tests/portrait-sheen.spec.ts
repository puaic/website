import { test, expect, devices } from "@playwright/test";

for (const mobile of [false, true]) {
  test(`portrait sweep works without hover on ${mobile ? "touch" : "desktop"}`, async ({ browser }, info) => {
    const context = await browser.newContext({
      ...(mobile ? devices["iPhone 13"] : { viewport: { width: 1280, height: 900 } }),
      baseURL: process.env.TEST_URL || "http://127.0.0.1:3000",
      reducedMotion: "no-preference",
    });
    try {
      const page = await context.newPage();
      await page.goto("/people");
      const card = page.locator(".person:has(.monogram.portrait)").first();
      await expect(card).toBeVisible();
      await expect.poll(() => card.locator(".monogram.portrait").evaluate(n =>
        getComputedStyle(n, "::after").animationName)).toBe("portrait-sheen");
      await card.click({ trial: true });
      await page.goto("/people/golam-monayem");
      const portrait = page.locator(".identity .monogram.portrait");
      await expect(portrait).toBeVisible();
      await expect(page.locator(".identity .pattern")).toHaveCount(0);
      await expect(page.getByRole("heading", { name: "Golam Monayem" })).toBeVisible();
      const state = await portrait.evaluate(n => {
        const css = getComputedStyle(n, "::after");
        return { name: css.animationName, duration: css.animationDuration,
          repeat: css.animationIterationCount, pointer: css.pointerEvents };
      });
      expect(state).toEqual({ name: "portrait-sheen", duration: "7s", repeat: "infinite", pointer: "none" });
      const sweep = await portrait.evaluate(n => {
        const animation = n.getAnimations({ subtree: true }).find(a => a instanceof CSSAnimation && a.animationName === "portrait-sheen");
        if (!animation) return null;
        animation.pause();
        animation.currentTime = 0;
        const start = getComputedStyle(n, "::after").transform;
        animation.currentTime = 950;
        const mid = getComputedStyle(n, "::after").transform;
        return { start, mid };
      });
      expect(sweep).not.toBeNull();
      expect(sweep!.start).not.toEqual(sweep!.mid);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath(mobile ? "mobile-sheen.png" : "desktop-sheen.png") });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect.poll(() => portrait.evaluate(n => getComputedStyle(n, "::after").animationName)).toBe("none");
    } finally {
      await context.close();
    }
  });
}
