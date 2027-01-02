import {test,expect} from "@playwright/test";
test("Applied is browser-local, separated by submission kind and campaign",async({page,browser})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local fixtures only");
 const path="/events/registration-spotlight-preview";
 await page.goto(path);
 const event=page.locator("#spotlight .openBadge"),member=page.locator(".campaignPanel .openBadge");
 await expect(event).toHaveText("Registration open");
 await expect(member).toHaveText("Applications open");
 await page.evaluate(()=>{localStorage.setItem("puaic-submitted:event:foundation-preview","1");window.dispatchEvent(new Event("puaic-submission-received"))});
 await expect(event).toHaveText("Applied");
 await expect(member).toHaveText("Applications open");
 await expect(event).toHaveAttribute("title","Application submitted on this browser; not approval.");
 await page.reload();
 await expect(event).toHaveText("Applied");
 await expect(page.locator("#spotlight .signalActions button")).toBeDisabled();
 const context=await browser.newContext();
 try{
  const another=await context.newPage();
  await another.goto(new URL(path,page.url()).toString());
  await expect(another.locator("#spotlight .openBadge")).toHaveText("Registration open");
  await expect(another.locator(".campaignPanel .openBadge")).toHaveText("Applications open");
 }finally{await context.close()}
 await page.evaluate(()=>{localStorage.setItem("puaic-submitted:membership:demo-campaign","1");window.dispatchEvent(new Event("puaic-submission-received"))});
 await expect(member).toHaveText("Applied");
 await page.evaluate(()=>localStorage.clear());
 await page.goto(path+"?applied=1");
 await expect(event).toHaveText("Applied");
 await expect(member).toHaveText("Applied");
 expect(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith("puaic-submitted:")))).toBe(false);
 await expect(page.getByRole("meter",{name:"Application period elapsed"})).toBeVisible();
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
