import test from "node:test";
import assert from "node:assert/strict";
import {eventDashboard} from "../lib/admin-dashboard.ts";
test("Dhaka monthly dashboard counts delivered events, not drafts, announcements, cancellations or removed events",()=>{
 const e={slug:"a",title:"Event",description:"",category:"Workshop",year:2027,start:"2026-12-31T19:00:00Z",end:"2026-12-31T20:00:00Z",published:true};
 const out=eventDashboard([e,{...e,slug:"b",published:false},{...e,slug:"c",category:"Announcement"},{...e,slug:"d",options:{state:"cancelled",completed:true}},{...e,slug:"e",options:{removed:true}},{...e,slug:"f",start:"2027-01-03T00:00:00Z"}],Date.parse("2027-01-02T00:00:00Z"));
 assert.equal(out.thisMonth,1);assert.equal(out.total,1);assert.equal(out.months.length,6);
});
