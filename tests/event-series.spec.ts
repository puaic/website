import {test,expect} from "@playwright/test";
test("foundation tickets, per-session prices and package registration preview",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local fixture");
 await page.goto("/events/foundation-preview");
 await expect(page.getByText("BDT 50",{exact:true})).toHaveCount(6);
 await expect(page.getByText("30 seats available",{exact:true})).toHaveCount(5);
 for(const width of [390,768,1440]){
  await page.setViewportSize({width,height:850});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await page.goto("/events/foundation-preview/register");
 await page.getByRole("checkbox",{name:"Full series — BDT 200"}).check();
 await expect(page.getByText("Total fee: BDT 200")).toBeVisible();
 await expect(page.locator('input[name="series_sessions"]:checked')).toHaveCount(5);
 await page.getByRole("checkbox",{name:"Full series — BDT 200"}).uncheck();
 await page.locator('input[name="series_sessions"]').first().check();
 await expect(page.getByText("Total fee: BDT 50",{exact:true})).toBeVisible();
 await page.getByLabel(/Full name/).fill("Preview Student");
 await page.getByLabel(/Email address/).fill("demo@example.invalid");
 await page.getByLabel(/Student ID/).fill("PREVIEW-123");
 await page.getByLabel("I agree",{exact:true}).check();
 await page.getByRole("button",{name:"Check answers"}).click();
 await expect(page.getByText("Preview validated. No registration was submitted or saved.")).toBeVisible();
});
test("admin add, reorder and remove sessions changes aggregate places",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local fixture");
 await page.goto("/admin/foundation-editor-preview");
 await expect(page.getByText("Total places across sessions: 150. Individual limits are enforced on registration.")).toBeVisible();
 await page.getByRole("button",{name:"Add session",exact:true}).click();
 await expect(page.getByText("Session 6 · New session")).toBeVisible();
 await page.getByRole("button",{name:"Move session 6 up"}).click();
 await expect(page.getByText("Session 5 · New session")).toBeVisible();
 await page.getByRole("button",{name:"Remove session 5"}).click();
 await expect(page.getByText("Total places across sessions: 150. Individual limits are enforced on registration.")).toBeVisible();
});
