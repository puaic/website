import { test, expect } from "@playwright/test";
import { defaults, type FeedData, type Active } from "../lib/spotlight";

test("home adds only live registration cards under the hero; dual layout and expiry", async ({ page }) => {
  const now = Date.now();
  const at = (delta: number) => new Date(now + delta).toISOString();
  const campaign = { title: "QA membership intake", slug: "qa-membership", start: at(-60000), end: at(3600000) };
  const event: Active = {
    slug: "qa-event", title: "QA event registration", category: "Workshop",
    start: at(7200000), end: at(10800000), opens: at(-60000), deadline: at(3600000),
    description: "Test only", status: "Registration open", limited: false, left: 10, total: 20
  };
  let payload: FeedData = { now, settings: defaults, events: [], campaigns: [campaign] };
  let requests = 0;
  await page.route("**/api/spotlight", route => { requests++; return route.fulfill({ json: { ...payload, now: Date.now() } }); });
  await page.goto("/");
  const nextFeed = async () => {
    const before = requests;
    await expect.poll(async () => { await page.evaluate(() => window.dispatchEvent(new Event("focus"))); return requests; }, { timeout: 15000, intervals: [1700, 1700, 1700] }).toBeGreaterThan(before);
  };
  await nextFeed();
  const membership = page.locator(".campaignSpotlight");
  await expect(membership.getByText("QA membership intake")).toBeVisible();
  await expect(membership.locator(".signalHead")).toHaveCount(0);
  await expect(membership.locator(".campaignPanel")).toHaveCSS("border-left-width","1px");
  await expect(membership.locator(".campaignPanel")).toHaveCSS("border-top-left-radius","12px");
  expect(await page.locator(".atlasIndex").evaluate(el=>!!(el.compareDocumentPosition(document.querySelector(".campaignSpotlight")!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBeTruthy();
  await expect(membership.getByRole("link", {name:"Apply for membership"})).toHaveAttribute("href","/membership#membership-application");
  await expect(page.locator("#spotlight")).toHaveCount(0);
  await expect(membership.locator(".digits b")).toHaveCount(4);
  payload = { ...payload, events: [event] };
  await nextFeed();
  await expect(page.locator("#spotlight").getByText("QA event registration")).toBeVisible();
  for (const width of [390,900,1366]) {
    await page.setViewportSize({width, height:900});
    const a = await page.locator("#spotlight").boundingBox(), b = await membership.boundingBox();
    expect(a && b).toBeTruthy();
    if (width >= 981) expect(Math.abs(a!.y - b!.y)).toBeLessThan(5);
    else expect(b!.y).toBeGreaterThan(a!.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width === 390 || width === 1366) await page.locator(".registrationSpotlights").screenshot({path: `test-results/campaign-spotlight-${width}.png`});
  }
  payload = { ...payload, campaigns: [] };
  await nextFeed();
  await expect(membership).toHaveCount(0);
  await expect(page.locator("#spotlight")).toBeVisible();
  payload = { ...payload, events: [], campaigns: [] };
  await nextFeed();
  await expect(membership).toHaveCount(0);
  await expect(page.locator("#spotlight")).toHaveCount(0);
});
