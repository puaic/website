import {test,expect} from "@playwright/test";
test("Alumni cards group former roles with responsive one or many profiles",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local preview");
 await page.goto("/admin/alumni-preview");
 await expect(page.getByRole("heading",{name:"Former Moderators",exact:true})).toBeVisible();
 await expect(page.locator("#alumni-president + .alumniGrid .alumniCard")).toHaveCount(3);
 await expect(page.locator("#alumni-panel-member + .alumniGrid .alumniCard")).toHaveCount(5);
 for(const width of [320,390,768,1024,1440]){
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
   if(width===390||width===1440) await page.screenshot({path:"test-results/alumni-"+width+".png",fullPage:true});
 }
 await page.goto("/alumni");
 await expect(page.getByRole("heading",{name:"Alumni",exact:true})).toBeVisible();
 await expect(page.getByText("Former committee profiles will appear here as they are added.")).toBeVisible();
});
test("Admin alumni form offers name, role, batch, ordering, photo and no preview writes",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local preview");
 await page.goto("/admin/alumni-editor-preview");
 await page.getByLabel("Full name").fill("Sample Former Member");
 await page.getByLabel("Former role").selectOption("president");
 await page.getByLabel("Batch", {exact:true}).fill("2023");
 await page.getByLabel("Display order within role").fill("1");
 await expect(page.getByRole("button",{name:"Save draft"})).toBeDisabled();
 await expect(page.getByLabel("Saved image")).toBeVisible();
 for(const width of [320,390,1440]){
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
   if(width===390||width===1440) await page.screenshot({path:"test-results/alumni-editor-"+width+".png",fullPage:true});
 }
});
