import test from "node:test";
import assert from "node:assert/strict";
import {clubStatistics,defaultClubStats} from "../lib/club-stats";
import {validateContent} from "../lib/server/cms-schema";

test("club totals preserve user-approved defaults and validated editable CMS data",()=>{
  assert.deepEqual(clubStatistics(),{enabled:true,committee:17,members:60,events:7,membersPlus:true,eventsPlus:true});
  const home={title:"Home",slug:"home",clubStats:{...defaultClubStats,committee:19,members:73,events:12,eventsPlus:false}};
  assert.deepEqual(validateContent("home",home).clubStats,home.clubStats);
  assert.throws(()=>validateContent("home",{...home,clubStats:{...home.clubStats,members:-1}}));
  assert.throws(()=>validateContent("home",{...home,clubStats:{...home.clubStats,events:7.5}}));
  assert.throws(()=>validateContent("home",{...home,clubStats:{...home.clubStats,events:1000001}}));
  assert.throws(()=>validateContent("people",home));
});
