import {test,expect} from "@playwright/test";
test("Event registration timer joins the registration form and respects closed events", async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"demo only");
 await page.goto("/events/demo-workshop/register");
 const banner=page.locator(".eventApplicationCard .membershipDeadlineBanner"), form=page.locator(".eventApplicationCard form");
 await expect(banner).toBeVisible();await expect(banner.locator(".digits b")).toHaveCount(4);
 const before=await banner.locator(".digits").innerText();await expect.poll(()=>banner.locator(".digits").innerText()).not.toBe(before);
 for(const width of [390,900,1440]){await page.setViewportSize({width,height:900});const b=await banner.boundingBox(), f=await form.boundingBox();expect(Math.abs(b!.y+b!.height-f!.y)).toBeLessThan(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto("/events/titanic/register");await expect(page.locator(".membershipDeadlineBanner")).toHaveCount(0);await expect(page.getByText("Registration closed",{exact:true})).toBeVisible();
});
