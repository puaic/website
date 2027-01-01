import {test,expect} from "@playwright/test";
test("Home replaces mission panels with three useful student pathways",async({page})=>{
 await page.goto("/");const section=page.locator("#about .homeValue");await expect(section).toBeVisible();
 await expect(section.getByRole("link",{name:"About the club"})).toHaveCount(0);
 const cards=section.locator(".homeValueCard");await expect(cards).toHaveCount(3);
 for(const [i,href] of ["/events","/projects","/membership"].entries())await expect(cards.nth(i)).toHaveAttribute("href",href);
 await expect(section.getByText("Our mission",{exact:true})).toHaveCount(0);
 for(const width of [320,390,900,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();const b=await section.boundingBox();expect(b!.height).toBeLessThan(width<=800?520:340);}
 await page.goto("/about");await expect(page.getByRole("heading",{name:"Why we exist"})).toBeVisible();await expect(page.getByRole("heading",{name:"Where we want to go"})).toBeVisible();
});
