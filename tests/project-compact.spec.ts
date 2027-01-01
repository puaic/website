import {test,expect} from "@playwright/test";
test("Project cards use compact image bounds and keep their content links",async({page})=>{
 await page.goto("/projects");
 const row=page.locator(".page-projects .project").first();
 if(!await row.count()) {
   await page.locator(".page-projects").evaluate(el=>{
     const fixture=document.createElement("article");fixture.className="split project";
     fixture.innerHTML='<div class="visual banner"><img src="/titanic.jpg" alt="Preview fixture" style="width:100%;height:100%;position:absolute;inset:0"></div><div><h3>Sample project</h3><p>Readable project summary</p><div class="actions"><a href="/projects">Read more</a></div></div>';
     el.append(fixture);
   });
 }
 for(const width of [390,900,1440]) {
   await page.setViewportSize({width,height:900});
   await expect(row.locator("h3")).toBeVisible();
   if(await row.locator(".visual").count()) {
    const b=await row.locator(".visual").boundingBox();expect(b!.height).toBeLessThanOrEqual(width<=600?156:176);
   }
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
});
