import { test,expect } from "@playwright/test";
test("club count-up is readable before events, responsive, and reduced-motion safe",async({page})=>{
  await page.goto("/");
  const section=page.locator(".clubStats");
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByRole("heading",{name:"Club at a glance"})).toBeVisible();
  await expect(section.getByText("Advisory Panel & Executive Members",{exact:true})).toBeVisible();
  const number=await section.locator(".clubStatNumber").first().boundingBox(), label=await section.locator(".clubStat dt").first().boundingBox(); expect(number!.y).toBeLessThan(label!.y);
  await expect(section.locator(".clubStatNumber")).toHaveText(["17","60+","7+"]);
  const pos=await page.evaluate(()=>({stats:document.querySelector(".clubStats")!.getBoundingClientRect().top,events:document.querySelector("#events")!.getBoundingClientRect().top}));
  expect(pos.stats).toBeLessThan(pos.events);
  for(const width of [390,900,1440]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    if(width===390){ const boxes=await section.locator(".clubStat").evaluateAll(cards=>cards.map(card=>card.getBoundingClientRect().top)); expect(new Set(boxes).size).toBe(1); await expect(section.locator(".clubStat").nth(1)).toHaveCSS("border-inline-start-width","1px"); }
    await section.screenshot({path:`test-results/club-stats-${width}.png`});
  }
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.reload();
  await page.locator(".clubStats").scrollIntoViewIfNeeded();
  await expect(section.locator(".clubStatNumber")).toHaveText(["17","60+","7+"],{timeout:6000});
});
