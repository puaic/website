import {test, expect} from "@playwright/test";
import {topics} from "../lib/content";

test("all seven topics render a distinct lightweight illustration and work on mobile",async({page})=>{
  await page.goto("/");
  const section=page.locator(".topics");
  await expect(section).toBeVisible();
  const artwork=section.locator(".topicArtwork");
  const shapes=new Set<string>();
  const [buttons, article]=[section.getByRole("button"),section.locator("article")];
  await expect(buttons).toHaveCount(7);
  await expect(section.locator("button .lucide-arrow-up-right")).toHaveCount(0);
  await expect(section.locator("button svg")).toHaveCount(0);
  await expect(buttons.first()).toHaveAttribute("aria-controls","topic-detail");
  for(let i=0;i<topics.length;i++){
    await buttons.nth(i).click();
    await expect(buttons.nth(i)).toHaveAttribute("aria-pressed","true");
    await expect(buttons.nth(i)).toHaveCSS("background-color","rgb(32, 60, 129)");
    await expect(article.getByRole("heading")).toHaveText(topics[i][1]);
    await expect(artwork).toBeVisible();
    shapes.add(await artwork.innerHTML());
  }
  expect(shapes.size).toBe(7);
  for(const width of [390,900,1440]){
    await page.setViewportSize({width,height:900});
    if(width===390){const positions=await buttons.evaluateAll(nodes=>nodes.map(n=>({left:n.getBoundingClientRect().left,right:n.getBoundingClientRect().right})));expect(positions.every(x=>x.left>=0&&x.right<=390)).toBeTruthy();}
    await buttons.nth(0).click();
    await buttons.nth(6).click();
    await expect(article.getByRole("heading")).toHaveText(topics[6][1]);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    await section.screenshot({path:`test-results/topic-robot-${width}.png`});
  }
  await buttons.nth(2).click();
  await section.screenshot({path:"test-results/topic-vision.png"});
});
