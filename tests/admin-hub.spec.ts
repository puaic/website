import {test,expect} from "@playwright/test";
test("Simple admin dashboard has direct task links and fits phone and desktop",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local design-only preview");
 await page.goto("/admin/simple-preview");
 const dashboard=page.locator(".adminDashboard");
 await expect(dashboard.getByRole("heading",{name:"Dashboard"})).toBeVisible();
 await expect(page.locator(".adminPageNav a")).toHaveCount(9);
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

test("Membership request overview and status badges fit phones and desktop",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local design-only preview");
 await page.goto("/admin/membership-requests-preview");
 const campaign=page.locator(".membershipCampaignPanel");
 await expect(campaign.getByText("Active campaign",{exact:true})).toHaveCount(1);
 await expect(campaign.getByText("Not currently open",{exact:true})).toHaveCount(1);
 await expect(campaign.locator(".campaignRunning")).toHaveCount(1);
 await expect(campaign.locator(".campaignRunning")).toContainText("20 Jan 2027");
 await expect(page.locator(".membershipApplicationsPanel")).toBeVisible();
 await expect(page.locator(".membershipMemberPanel")).toBeVisible();
 const panel=page.locator(".membershipRequestSummary");
 await expect(panel.locator(".requestMetric")).toHaveCount(6);
 await expect(panel.getByRole("button",{name:"CSV",exact:true})).toBeDisabled();
 await expect(panel.getByRole("button",{name:"Excel",exact:true})).toBeDisabled();
 await expect(panel.locator(".requestMetric.request-total strong")).toHaveText("17");
 await expect(panel.locator(".requestMetric.request-new strong")).toHaveText("5");
 await expect(page.locator(".requestNavBadge")).toHaveText("5");
 await expect(page.locator(".requestRow .requestStatus")).toHaveCount(6);
 for(const width of [320,390,900,1440]) {
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
   if(width===390||width===1440)await page.screenshot({path:`test-results/membership-requests-${width}.png`,fullPage:true});
 }
});
