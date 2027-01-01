import {test,expect} from "@playwright/test";
test("Open membership campaign places the form before club benefits without enabling preview submission",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local read-only preview");
 await page.goto("/admin/membership-preview");
 await expect(page.locator(".membershipInfoGrid>div")).toHaveCount(4);
 await expect(page.locator(".membershipFaq")).toBeVisible();
 await expect(page.getByText("Applications open",{exact:true})).toHaveCount(0);
 const campaign=page.locator("#membership-application");
 const banner=campaign.locator(".membershipDeadlineBanner");
 await expect(banner.locator(".digits b")).toHaveCount(4);
 await expect(banner.getByText("Application deadline",{exact:false})).toBeVisible();
 const original=await banner.locator(".digits").innerText();
 await expect.poll(()=>banner.locator(".digits").innerText()).not.toBe(original);
 await expect(campaign.getByRole("heading",{name:"Apply for membership"})).toBeVisible();
 await expect(campaign.getByRole("button",{name:"Preview only"})).toBeDisabled();
 await expect(campaign.locator(".membershipApplicationBody")).toHaveCSS("background-color","rgb(194, 213, 240)");
 await expect(campaign.locator('input[name="name"]')).toHaveCSS("background-color","rgb(255, 255, 255)");
 for(const width of [390,800,1440]){
  await page.setViewportSize({width,height:900});
  const field=await campaign.locator('input[name="name"]').boundingBox();
  const benefits=await page.locator("#benefits").boundingBox();
  expect(field!.y).toBeLessThan(benefits!.y);expect(field!.y).toBeLessThan(900);
  const b=await banner.boundingBox();expect(b!.y+b!.height).toBeLessThan(field!.y);
  const body=await campaign.locator(".membershipApplicationBody").boundingBox();expect(Math.abs(b!.y+b!.height-body!.y)).toBeLessThan(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
});
