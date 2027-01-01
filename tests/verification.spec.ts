import { test, expect } from "@playwright/test";

test("Student ID verification displays only consented identity and clears stale results", async ({page}, testInfo) => {
  await page.route("**/api/verify", async route => {
    const body = route.request().postDataJSON();
    expect(body.self).toBe(true);
    const found = body.value === "12345678";
    await route.fulfill({json: {verified: found, member: found ? {name: "Synthetic Person", role: "President"} : null}});
  });
  await page.goto("/verify");
  const panel = page.locator("section.panel").filter({has: page.getByRole("heading", {name: "Check by Student ID"})});
  const id = panel.getByLabel("Student ID", {exact: true});
  await id.fill("12345678");
  await panel.getByRole("button", {name:"Verify membership"}).click();
  await expect(panel.getByText("Active PUAIC membership verified.")).toBeVisible();
  await expect(panel.getByRole("heading", {name:"Synthetic Person"})).toBeVisible();
  await expect(panel.getByText("President", {exact:true})).toBeVisible();
  await page.screenshot({path:testInfo.outputPath("verification-desktop.png")});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:testInfo.outputPath("verification-mobile.png")});
  await id.fill("87654321");
  await expect(panel.getByText("Synthetic Person")).toHaveCount(0);
  await panel.getByRole("button", {name:"Verify membership"}).click();
  await expect(panel.getByText("No active public membership could be verified.")).toBeVisible();
  await expect(panel.getByText("President", {exact:true})).toHaveCount(0);
});
