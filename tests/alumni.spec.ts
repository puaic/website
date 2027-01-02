import {test,expect} from "@playwright/test";
test("Alumni cards group former roles with responsive one or many profiles",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local preview");
 await page.goto("/admin/alumni-preview");
 await expect(page.getByRole("heading",{name:"Former Advisors & Moderators",exact:true})).toBeVisible();
 await expect(page.locator("#alumni-leadership + .alumniGrid .alumniCard")).toHaveCount(4);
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

test("Verified former roster preview uses all 15 original photos and excludes current president",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local preview");
 await page.goto("/admin/alumni-import-preview");
 await expect(page.locator(".alumniCard")).toHaveCount(15);
 await expect(page.locator("#alumni-advisory + .alumniGrid .alumniCard")).toHaveCount(2);
 await expect(page.locator("#alumni-leadership + .alumniGrid .alumniCard")).toHaveCount(3);
 await expect(page.locator("#alumni-secretariat + .alumniGrid .alumniCard")).toHaveCount(2);
 await expect(page.locator(".alumniPhotoMatched img")).toHaveCount(1);
 await expect(page.locator(".alumniCard").filter({hasText:"Golam Monayem"})).toHaveCount(0);
 await expect(page.getByText("Shihab Sarar",{exact:true})).toBeVisible();
 await expect(page.getByText("Former General Secretary",{exact:true})).toBeVisible();
 for(const img of await page.locator(".alumniPhoto img").all()){
  await img.scrollIntoViewIfNeeded();
  await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBeTruthy();
 }
 await page.setViewportSize({width:390,height:900});await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:"test-results/alumni-original-390.png",fullPage:true});
 await page.setViewportSize({width:1440,height:900});
 await page.screenshot({path:"test-results/alumni-original-1440.png",fullPage:true});
});
test("Alumni photo sheen is gentle and respects reduced motion",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local preview");
 await page.emulateMedia({reducedMotion:"no-preference"});
 await page.goto("/admin/alumni-import-preview");
 const photo=page.locator(".alumniPhoto:has(img)").first();
 await expect(photo).toBeVisible();
 expect(await photo.evaluate(el=>getComputedStyle(el,"::after").animationName)).toBe("portrait-sheen");
 expect(await photo.evaluate(el=>getComputedStyle(el,"::after").animationDuration)).toBe("6s");
 await page.emulateMedia({reducedMotion:"reduce"});
 expect(await photo.evaluate(el=>getComputedStyle(el,"::after").animationName)).toBe("none");
 const card=page.locator(".alumniCard").first(); await page.emulateMedia({reducedMotion:"no-preference"}); await card.hover(); const halves=await card.evaluate(el=>["::before","::after"].map(p=>{const css=getComputedStyle(el,p);return {name:css.animationName,fill:css.animationFillMode}})); expect(halves).toEqual([{name:"alumni-edge-first",fill:"forwards"},{name:"alumni-edge-second",fill:"forwards"}]); await expect.poll(()=>card.evaluate(el=>["::before","::after"].map(p=>getComputedStyle(el,p).clipPath))).toEqual(["inset(0px 0% 0% 0px)","inset(0% 0px 0px 0%)"]); expect(await card.evaluate(el=>getComputedStyle(el).cursor)).not.toBe("pointer"); await page.emulateMedia({reducedMotion:"reduce"}); expect(await card.evaluate(el=>getComputedStyle(el,"::after").animationName)).toBe("none"); await card.screenshot({path:"test-results/alumni-hover-outline.png"});
});
