import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const css = [
  "app/layout.css",
  "app/ui.css",
  "app/mobile.css",
  "app/people.css",
  "app/refine.css",
  "app/spotlight.css",
  "app/admin/[[...path]]/workspace.css",
  "app/admin/[[...path]]/cms.css",
]
  .map((name) => readFileSync(name, "utf8"))
  .join("\n");

// Layout contract uses the actual stylesheet and synthetic markup matching the
// member and event toolbar structures. The real live UI is checked after deploy.
const component = `<main class="operations"><div class="deskLayout"><div class="opBody">
<h1>Membership</h1><section class="opBox memberDesk"><div class="memberHead"><h2>Member records</h2><button class="memberPrimary">Add member</button></div><fieldset style="border:0;padding:0;min-width:0">
<p>Student ID lookup shows only active members who consented. Phone is private.</p>
<form class="memberToolbar"><label>Search by name, email, Student ID or membership ID<input type="search" placeholder="Name, email or ID"></label>
<label>Status<select><option>all</option></select></label>
<div class="opButtons"><button>Show records</button><button type="button">Export CSV</button><button type="button">Export Excel</button></div></form>
<details><summary>Import approved members from CSV</summary></details>
<div class="memberList"><div class="opBox memberRow"><strong>Sample Member</strong><p>Sample information</p><button>Edit</button></div><div class="opBox memberRow"><strong>Sample Member 2</strong><p>Sample information</p><button>Download QR card</button></div></div>
<form class="opBox memberEditor"><h3>New member</h3><label>Full name<input></label><label>Phone / WhatsApp<input></label><label>Student ID<input></label><label>Department<input></label><label>Membership term<input></label><label>Club role<input></label><label><input type="checkbox">Member consent</label><div class="opButtons"><button>Save member</button><button type="button">Cancel</button></div></form>
</fieldset></section><div class="opSub"><h2>Event participants</h2><div class="opLinks"><button>Excel</button><button>CSV</button></div></div>
<form class="opFilter"><label>Search registrations<input type="search"></label><label>Status<select><option>All statuses</option></select></label><button class="btn">Search</button></form></div></div></main>`;
test("member and participant layout contract fit compact desktop and mobile layouts", async ({
  page,
}) => {
  await page.setContent(
    "<!doctype html><html><head><meta name='viewport' content='width=device-width, initial-scale=1'><style>" +
      css +
      "</style></head><body>" +
      component +
      "</body></html>",
  );
  const toolbar = page.locator(".memberToolbar");
  await expect(page.getByRole("button",{name:"Add member"})).toBeVisible();
  await expect(page.getByRole("button",{name:"Private student directory"})).toHaveCount(0);
  await expect(
    toolbar.getByRole("button", { name: "Show records" }),
  ).toBeVisible();
  await expect(
    toolbar.getByRole("button", { name: "Export CSV" }),
  ).toBeVisible();
  for (const width of [320, 390, 720, 768, 900, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      String(width),
    ).toBe(true);
    const search = await toolbar.getByRole("searchbox").boundingBox();
    const filter = await toolbar.getByRole("combobox").boundingBox();
    const actions = await toolbar.locator(".opButtons").boundingBox();
    expect(search && filter && actions).toBeTruthy();
    if (width >= 1280) {
      expect(Math.abs(search!.y - filter!.y)).toBeLessThan(10);
      expect(Math.abs(search!.y - actions!.y)).toBeLessThan(10);
    }
    if (width <= 720) {
      expect(filter!.y).toBeGreaterThan(search!.y);
      expect(actions!.y).toBeGreaterThan(filter!.y);
      expect(search!.height).toBeGreaterThanOrEqual(44);
    }
    if (width === 390 || width === 1440)
      await page.screenshot({
        path: "test-results/admin-layout-" + width + ".png",
        fullPage: true,
      });
  }
});
