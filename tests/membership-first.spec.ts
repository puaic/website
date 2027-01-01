import {test,expect} from "@playwright/test";
test("Open membership campaign places the form before club benefits without enabling preview submission",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local read-only preview");
 await page.goto("/admin/membership-preview");
 await expect(page.locator(".membershipInfoGrid>div")).toHaveCount(4);
 await expect(page.locator(".membershipFaq")).toBeVisible();
 await expect(page.getByText("Applications open",{exact:true})).toHaveCount(0);
 const campaign=page.locator("#membership-application");
 await expect(campaign.getByRole("heading",{name:"Apply for membership"})).toBeVisible();
 await expect(campaign.getByRole("button",{name:"Preview only"})).toBeDisabled();
 for(const width of [390,800,1440]){
  await page.setViewportSize({width,height:900});
  const field=await campaign.locator('input[name="name"]').boundingBox();
  const benefits=await page.locator("#benefits").boundingBox();
  expect(field!.y).toBeLessThan(benefits!.y);expect(field!.y).toBeLessThan(900);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
});
