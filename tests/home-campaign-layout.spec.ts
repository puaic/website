import {test,expect} from "@playwright/test";
test("Homepage shortcuts precede compact membership countdown",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local fixture only");
 await page.goto("/admin/home-campaign-preview");
 const card=page.locator(".campaignSpotlight");
 await expect(card).toBeVisible();
 await expect(card.locator(".digits b")).toHaveCount(4);
 await expect(card.locator(".signalHead")).toHaveCount(0);
 await expect(card.locator(".campaignPanel")).toHaveCSS("border-left-width","1px");
 await expect(card.locator(".campaignPanel")).toHaveCSS("border-top-left-radius","12px");
 for(const width of [390,900,1440]){
  await page.setViewportSize({width,height:900});
  const strip=await page.locator(".atlasIndex").boundingBox(), box=await card.boundingBox();
  expect(strip!.y+strip!.height).toBeLessThanOrEqual(box!.y+1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  if(width===390){const button=await card.getByRole("button",{name:"Apply for membership"}).boundingBox(); const timer=await card.locator(".spotClock").boundingBox();expect(button!.y).toBeGreaterThanOrEqual(timer!.y+timer!.height-1);expect(button!.width).toBeLessThan(box!.width); }
 }
});
