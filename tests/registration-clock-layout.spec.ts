import {test,expect} from "@playwright/test";
test("countdown hands and responsive groups remain legible",async({page})=>{
 test.skip(!!process.env.PRODUCTION_CHECK,"local visual fixtures");
 for(const path of ["/events/foundation-preview","/events/registration-spotlight-preview"]){
  await page.goto(path);
  if(path.includes("registration-spotlight-preview")){await expect(page.getByRole("button",{name:"Register now"})).toBeDisabled();await expect(page.locator("#spotlight .signalStatus")).not.toContainText("Workshop Series");}
  const clocks=page.locator(".spotClock");
  await expect(clocks.first()).toBeVisible();
  const hand=clocks.first().locator(".clockSeconds");
  const initial=await hand.getAttribute("transform");
  await expect.poll(()=>hand.getAttribute("transform")).not.toBe(initial);
  for(const width of [320,390,768,1024,1440]){
   await page.setViewportSize({width,height:900});
   const result=await page.evaluate(()=>{
    return {overflow:document.documentElement.scrollWidth>innerWidth,legible:[...document.querySelectorAll(".spotClock .digits")].every(d=>{
      const boxes=[...d.querySelectorAll("b")].map(b=>{const range=document.createRange();range.selectNodeContents(b);return range.getBoundingClientRect();});
      return boxes.length===4&&boxes.every((r,i)=>i===0||r.left>=boxes[i-1].right+2)&&boxes[0].left>=d.getBoundingClientRect().left-1&&boxes[3].right<=d.getBoundingClientRect().right+1;
    })};
   });
   expect(result).toEqual({overflow:false,legible:true});
  }
 }
});
