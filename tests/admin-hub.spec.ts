import {test,expect} from "@playwright/test";
test("Simple admin dashboard has direct task links and fits phone and desktop",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local design-only preview");
 await page.goto("/admin/simple-preview");
 const dashboard=page.locator(".adminDashboard");
 await expect(dashboard.getByRole("heading",{name:"Dashboard"})).toBeVisible();
 await expect(page.locator(".adminPageNav a")).toHaveCount(8);
 await expect(page.locator(".deskDesktop nav a")).toHaveCount(3);
 await expect(dashboard.locator(".adminMetric")).toHaveCount(4);
 await expect(dashboard.locator(".adminBarColumn")).toHaveCount(6);
 await expect(page.locator(".adminPageNav a").filter({hasText:"Projects"})).toHaveAttribute("href","/admin/content/projects");
 for(const width of [320,390,900,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  if(width===390||width===1440) await dashboard.screenshot({path:`test-results/admin-dashboard-${width}.png`});
 }
});
