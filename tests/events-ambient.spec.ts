import {test,expect} from "@playwright/test";
test("events-only decorative dots move without covering controls or causing mobile overflow",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/events");
  const ambient=page.locator(".eventsAmbient");
  await expect(ambient).toBeVisible();
  const layer=await ambient.evaluate(e=>{const s=getComputedStyle(e,"::before");return {animation:s.animationName,opacity:Number(s.opacity),pointer:s.pointerEvents,position:s.position};});
  expect(layer.animation).toBe("events-network-drift");
  expect(layer.opacity).toBeLessThan(.35);
  expect(layer.pointer).toBe("none");
  expect(layer.position).toBe("fixed");
  const motion=await ambient.evaluate(async e=>{const a=getComputedStyle(e,"::before").transform;await new Promise(r=>setTimeout(r,750));return a!==getComputedStyle(e,"::before").transform;});
  expect(motion).toBeTruthy();
  await page.getByRole("searchbox").fill("qa-no-such-event");
  await expect(page.getByText("No matching events.")).toBeVisible();
  await page.getByRole("button",{name:"Clear filters"}).click();
  for(const width of [390,900,1440]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    if(width===390||width===1440)await page.screenshot({path:`test-results/events-ambient-${width}.png`});
  }
  await page.emulateMedia({reducedMotion:"reduce"});
  expect(await ambient.evaluate(e=>getComputedStyle(e,"::before").animationName)).toBe("none");
  await page.goto("/");
  await expect(ambient).toHaveCount(0);
});
