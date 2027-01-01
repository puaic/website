import {test,expect} from "@playwright/test";
test("Events neural particles connect locally, move independently and stop for reduced motion",async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/events");
  const field=page.locator(".ambientNeuralCanvas");
  await expect(field).toHaveAttribute("data-ready","true");
  await expect(field).toHaveCSS("pointer-events","none");
  await expect(field).toHaveCSS("position","fixed");
  const a=await field.evaluate((c:HTMLCanvasElement)=>c.toDataURL());
  await page.waitForTimeout(500);
  expect(await field.evaluate((c:HTMLCanvasElement)=>c.toDataURL())).not.toBe(a);
  await page.getByRole("searchbox").fill("qa-no-such-event");
  await expect(page.getByText("No matching events.")).toBeVisible();
  await page.getByRole("button",{name:"Clear filters"}).click();
  for(const width of [390,900,1440]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    if(width===390||width===1440)await page.screenshot({path:`test-results/events-ambient-${width}.png`});
  }
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.waitForTimeout(200);
  const still=await field.evaluate((c:HTMLCanvasElement)=>c.toDataURL());
  await page.waitForTimeout(500);
  expect(await field.evaluate((c:HTMLCanvasElement)=>c.toDataURL())).toBe(still);
  for (const route of ["/about","/people","/projects"]) { await page.goto(route); await expect(field).toHaveAttribute("data-ready","true"); }
  for (const route of ["/","/verify","/membership","/contact","/gallery"]) { await page.goto(route); await expect(field).toHaveCount(0); }
});

test("Interior headings identify the current page and preserve responsive layout", async ({page})=>{
  for (const [route,label] of [["/events","Events"],["/about","About"],["/people","People"],["/projects","Projects"],["/gallery","Gallery"],["/contact","Contact"],["/membership","Membership"],["/verify","Verify Membership"]]) {
    await page.goto(route);
    const heading=page.locator(".pageHeading");
    await expect(heading.getByRole("heading",{level:1})).toBeVisible();
    await expect(heading.locator("[aria-current=page]")).toHaveText(label);
    await expect(heading.getByRole("link",{name:"Home"})).toHaveAttribute("href","/");
    await expect(page.locator("main h1")).toHaveCount(1);
    for (const width of [390,900,1440]) {
      await page.setViewportSize({width,height:900});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
      if (route==="/about" && width!==900) await page.screenshot({path:`test-results/page-heading-about-${width}.png`});
    }
  }
  await page.goto("/");
  await expect(page.locator(".pageHeading")).toHaveCount(0);
});

test("Page title scrolls under the fixed navigation, never over it", async ({page})=>{
  for (const route of ["/gallery","/about","/events","/membership"]) {
    await page.goto(route);
    for(const width of [390,1440]){
      await page.setViewportSize({width,height:700});
      const heading=page.locator(".pageHeading");
      await expect(heading).toBeVisible();
      for (const scroll of [0,70,150,250]) {
        const result=await page.evaluate(scroll=>{
          window.scrollTo(0,scroll);
          const mast=document.querySelector(".mast")!;
          const rect=mast.getBoundingClientRect();
          const point=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
          const banner=document.querySelector(".pageHeading")!;
          return {topmost:!!point?.closest(".mast"),position:getComputedStyle(banner).position,z:getComputedStyle(banner).zIndex};
        },scroll);
        expect(result.topmost).toBe(true);
        expect(result.position).toBe("relative");
        expect(result.z).toBe("auto");
      }
    }
  }
});
