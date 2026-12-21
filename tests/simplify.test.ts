import type { Publication } from "../lib/cms";
import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { moveAppointment } from "../lib/committee-order";
import { galleryPhotos } from "../lib/gallery";
import { RichText } from "../components/RichText";
test("group reordering preserves people and positions, including tied order values",()=>{
  const items=[{personId:"a",role:"President",group:"Leadership",order:0},{personId:"b",role:"Executive",group:"Executives",order:0},{personId:"c",role:"Vice President",group:"Leadership",order:0}];
  const next=moveAppointment(items,2,-1);
  assert.deepEqual(next.map(({personId,role,group})=>({personId,role,group})).sort((a,b)=>a.personId.localeCompare(b.personId)),items.map(({personId,role,group})=>({personId,role,group})).sort((a,b)=>a.personId.localeCompare(b.personId)));
  assert.equal(next[0].personId,"c");
  assert.equal(next[2].personId,"a");
  assert.deepEqual(next[1],items[1]);
  assert.equal(moveAppointment(items,0,-1),items);
});
test("gallery shares published event photos, deduplicates and excludes hidden events",()=>{
 const items:Publication[]=[{id:"gallery",kind:"gallery",data:{title:"Album",slug:"album",image:"/titanic.jpg",alt:"Ship"}},{id:"event",kind:"event",data:{title:"Recap",slug:"public-event",blocks:[{kind:"image",value:"/api/media/test",text:"Workshop"}]}},{id:"event",kind:"event",data:{title:"Private",slug:"hidden-event",image:"/private.jpg",alt:"Private"}}];
 const photos=galleryPhotos(items,new Set(["public-event"]));
 assert.ok(photos.some(p=>p.alt==="Workshop"));
 assert.ok(!photos.some(p=>p.alt==="Private"));
 assert.equal(photos.filter(p=>p.src==="/titanic.jpg").length,1);
});
test("formatted copy renders allowed formatting and escapes stored HTML",()=>{
 const html=renderToStaticMarkup(createElement(RichText,{text:'**Bold** *italic* [safe](https://example.com)\n\n- One\n- Two\n\n<script>alert(1)</script> [bad](javascript:alert)'}));
 assert.ok(html.includes("<strong>Bold</strong>")&&html.includes("<em>italic</em>")&&html.includes("<ul>"));
 assert.ok(!html.includes("<script>")&&!html.includes('href="javascript:'));
});
