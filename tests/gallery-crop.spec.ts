import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";

test("gallery tiles fill their uniform blocks but enlarged image remains complete",async({page})=>{
  const css = ["app/layout.css","app/ui.css","app/mobile.css","components/atlas.css"].map(p=>readFileSync(p,"utf8")).join("\n");
  await page.setContent(`<style>${css}</style><div class="atlas"><section class="album"><div class="photos"><button><img alt="landscape" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='280'%3E%3Crect width='640' height='280' fill='blue'/%3E%3C/svg%3E"></button><button><img alt="portrait" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='640'%3E%3Crect width='280' height='640' fill='blue'/%3E%3C/svg%3E"></button></div><dialog open class="atlasViewer"><div class="enlarge"><img alt="complete" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='280'%3E%3Crect width='640' height='280' fill='blue'/%3E%3C/svg%3E"></div></dialog></section></div>`);
  for (const width of [390,900,1440]) {
    await page.setViewportSize({width,height:900});
    await expect(page.locator(".photos img").first()).toHaveCSS("object-fit","cover");
    await expect(page.locator(".photos img").last()).toHaveCSS("object-fit","cover");
    await expect(page.locator(".enlarge img")).toHaveCSS("object-fit","contain");
    const [a,b]=await Promise.all([page.locator(".photos button").first().boundingBox(),page.locator(".photos button").last().boundingBox()]);
    expect(Math.abs(a!.height-b!.height)).toBeLessThan(2);
  }
});

test("Homepage gallery thumbnails cover the banner, retaining the original gallery viewer",async({page})=>{
 const css=["app/layout.css","app/ui.css","app/mobile.css","components/atlas.css"].map(p=>readFileSync(p,"utf8")).join("\n");
 await page.setContent(`<style>${css}</style><div class="atlas"><div class="homeFlow"><section id="gallery"><article class="article"><div class="visual banner"><img alt="portrait" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='640'%3E%3Crect width='280' height='640' fill='blue'/%3E%3C/svg%3E"></div><div>Gallery item</div></article></section></div></div>`);
 for(const width of [390,900,1440]){
  await page.setViewportSize({width,height:900});
  await expect(page.locator("#gallery .banner img")).toHaveCSS("object-fit","cover");
 }
});
