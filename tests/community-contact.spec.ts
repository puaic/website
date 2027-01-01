import {test,expect} from "@playwright/test";
test("Community facts and contact redesign remain compact and usable",async({page})=>{
 await page.goto("/about");
 const community=page.locator(".communityStats");
 await expect(community).toBeVisible();
 await expect(community.locator("dt").filter({hasText:"Community followers"})).toBeVisible();
 await expect(community.getByText("400+",{exact:true})).toBeVisible();
 await expect(community.locator("dt").filter({hasText:"Committee members"})).toBeVisible();
 await expect(community.locator("dt").filter({hasText:"Registered members"})).toBeVisible();
 for(const width of [390,900,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width!==900)await community.screenshot({path:`test-results/community-${width}.png`});
 }
 await page.goto("/contact");
 const contact=page.locator(".contactLayout");
 await expect(contact.getByRole("heading",{name:"Contact information"})).toBeVisible();
 await expect(contact.getByRole("heading",{name:"Campus location"})).toBeVisible();
 await expect(contact.locator(".campusMiniMap img")).toBeVisible();
 await expect(contact.locator(".campusMiniMap img")).toHaveAttribute("src","/campus-gulshan-map.webp");
 await expect(contact.locator(".campusMiniMap figcaption a")).toHaveAttribute("href","https://www.openstreetmap.org/copyright");
 await expect(contact.getByRole("link",{name:"Get directions"})).toHaveAttribute("href",/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=/);
 for(const social of ["Facebook","GitHub","LinkedIn"]) { await expect(contact.getByRole("link",{name:social})).toBeVisible(); await expect(contact.locator(`svg[data-brand="${social}"]`)).toBeVisible(); }
 await expect(contact.getByText("Start a conversation")).toHaveCount(0);
 const form=contact.locator("form.cmsMessage");
 const live=process.env.PRODUCTION_CHECK==="1" && (process.env.TEST_URL||"").startsWith("https://");
 if (live || await form.count()) {
  await expect(form).toBeVisible();
  await expect(form.locator("input[name=consent]")).toHaveAttribute("required","");
  for(const field of ["name","email","subject","message"]) await expect(form.locator(`[name=${field}]`)).toBeVisible();
  if (live) await expect(form.getByRole("button",{name:"Submit"})).toBeEnabled();
  else if(await form.getByRole("button",{name:"Preview only"}).count()) await expect(form.getByRole("button",{name:"Preview only"})).toBeDisabled();
 }
 for(const width of [390,900,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width!==900)await contact.screenshot({path:`test-results/contact-${width}.png`});
 }
});
