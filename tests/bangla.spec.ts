import { test, expect } from "@playwright/test";

test("native Bangla switch persists, translates real content, and preserves forms", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("heading",{level:1})).toContainText("AI Club",{ignoreCase:true});
  await page.locator("header .languageSwitch").click();
  await expect(page.locator("html")).toHaveAttribute("lang","bn");
  await expect(page.locator(".atlas")).toHaveCSS("font-family", /Hind Siliguri/);
  expect(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('600 18px "Hind Siliguri"', "\u09ac\u09be\u0982\u09b2\u09be"); })).toBe(true);
  await expect(page.getByRole("heading",{level:1})).toContainText("এআই ক্লাব");
  await expect(page.locator("header nav")).toContainText("যোগ দিন");
  await expect(page.locator(".topics button").first()).toContainText("মেশিন লার্নিং");
  await expect(page.locator(".topicSteps")).toContainText("উদাহরণের ডেটা");
  for(const width of [320,390,900,981,1024,1440]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), String(width)).toBe(true);
    if(width<=760){
      const row=await page.locator(".atlasIndex a").evaluateAll(nodes=>nodes.map(e=>({top:e.getBoundingClientRect().top,fits:e.scrollWidth<=e.clientWidth+1})));
      expect(new Set(row.map(x=>x.top)).size).toBe(1);
      expect(row.every(x=>x.fits)).toBe(true);
    }
  }
  await page.setViewportSize({width:390,height:844});
  await page.getByRole("button",{name:"মেনু খুলুন"}).click();
  await expect(page.locator("header nav")).toContainText("গ্যালারি");
  await page.getByRole("button",{name:"যোগ দিন"}).click();
  await expect(page.locator("#more")).toContainText("সদস্য হওয়ার সুবিধা");
  await page.setViewportSize({width:1280,height:900});
  await page.goto("/about");
  await expect(page.getByRole("heading",{name:"আমরা কেন আছি"})).toBeVisible();
  await expect(page.getByRole("heading",{name:"ক্লাব কীভাবে পরিচালিত হয়"})).toBeVisible();
  await page.goto("/events");
  await expect(page.getByRole("heading",{level:1})).toBeVisible();
  await page.getByRole("searchbox",{name:"আয়োজন খুঁজুন"}).fill("টাইটানিক");
  await expect(page.locator(".eventRow")).toHaveCount(1);
  await page.getByRole("combobox",{name:"অবস্থা"}).selectOption("Upcoming");
  await expect(page.getByText("মিল আছে এমন আয়োজন পাওয়া যায়নি।")).toBeVisible();
  await page.goto("/membership");
  await expect(page.getByRole("heading",{level:1})).toContainText("সদস্যপদ");
  await expect(page.locator(".benefitList")).toContainText("বাস্তব এআই দক্ষতা");
  await page.goto("/verify");
  await expect(page.getByRole("heading",{name:"Student ID দিয়ে যাচাই"})).toBeVisible();
  await expect(page.locator("form").first().getByText("Student ID", {exact:true})).toBeVisible();
  let sentValue="";
  await page.route("**/api/verify", async route=>{
    sentValue=route.request().postDataJSON().value;
    await route.fulfill({json:sentValue==="00123456" ? {verified:true,member:{name:"Synthetic Test",role:"General Member"}} : {verified:false}});
  });
  await page.locator("form").first().locator('input[name="value"]').fill("00123456");
  await page.locator("form").first().getByRole("button",{name:"সদস্যপদ যাচাই"}).click();
  await expect(page.getByText("PUAIC-এর সক্রিয় সদস্যপদ যাচাই হয়েছে।")).toBeVisible();
  expect(sentValue).toBe("00123456");
  await expect(page.locator(".verifiedSuccess")).toBeVisible();
  await expect(page.locator(".verifiedSuccess")).toContainText("অভিনন্দন!");
  await expect(page.locator(".verifiedSuccess")).toHaveCSS("background-color", "rgb(230, 248, 239)");
  await page.locator("form").first().locator('input[name="value"]').fill("00000000");
  await page.locator("form").first().getByRole("button",{name:"সদস্যপদ যাচাই"}).click();
  await expect(page.getByText("সক্রিয় ও জনসমক্ষে যাচাইযোগ্য সদস্যপদ পাওয়া যায়নি।")).toBeVisible();
  await expect(page.locator(".verifiedSuccess")).toHaveCount(0);
  await expect(page.locator(".verifiedFailure")).toHaveCSS("background-color", "rgb(255, 240, 240)");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang","bn");
  await page.locator("footer .languageSwitch").click();
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  await expect(page.getByRole("heading",{name:"Check by Student ID"})).toBeVisible();
  expect(errors).toEqual([]);
});
