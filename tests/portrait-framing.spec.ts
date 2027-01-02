import {test,expect} from "@playwright/test";
test("Framing preview matches the public card and the styled import confirmation cannot write",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local design preview");
 await page.goto("/admin/alumni-framing-preview");
 const preview=page.locator(".portraitControls");
 await expect(preview.locator(".alumniCard > .alumniCrown")).toHaveCount(1);
 await expect(preview.getByLabel("Zoom")).toHaveValue("100");
 await preview.getByLabel("Zoom").press("End");
 await expect(preview.getByLabel("Zoom")).toHaveValue("220");
 await preview.getByLabel("Horizontal position").press("Home");
 await preview.getByLabel("Vertical position").press("End");
 await expect(preview.locator(".alumniPhoto img")).toHaveAttribute("style", /translate\(-60%, 60%\) scale\(2.2\)/);
 await expect(page.getByRole("button",{name:"Save draft"})).toBeDisabled();
 await page.getByRole("button",{name:"Import former committee"}).click();
 await expect(page.getByRole("dialog",{name:"Publish former committee?"})).toBeVisible();
 await expect(page.getByRole("button",{name:"Publish profiles"})).toBeDisabled();
 await page.getByRole("button",{name:"Cancel",exact:true}).click();
 await expect(page.getByRole("dialog")).not.toBeVisible();
 for(const width of [390,1440]){
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
   await preview.screenshot({path:"test-results/portrait-framing-"+width+".png"});
 }
});
