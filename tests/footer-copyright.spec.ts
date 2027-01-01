import { test,expect } from "@playwright/test";
test("copyright line is centered only on mobile",async({page})=>{
  await page.goto("/");
  const copyright=page.locator("footer .bottom > span");
  await page.setViewportSize({width:390,height:844});
  await expect(copyright).toHaveCSS("text-align","center");
  const center=await copyright.evaluate(e=>{const a=e.getBoundingClientRect(), b=e.parentElement!.getBoundingClientRect();return Math.abs((a.left+a.right)/2-(b.left+b.right)/2);});
  expect(center).toBeLessThan(2);
  await page.setViewportSize({width:1440,height:900});
  expect(await copyright.evaluate(e=>getComputedStyle(e).textAlign)).not.toBe("center");
  await expect(page.locator("footer .bottom").getByRole("link",{name:"Developer"})).toHaveAttribute("href","https://www.golammonayem.com/");
});
