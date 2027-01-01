import test from "node:test";
import assert from "node:assert/strict";
import {membershipRequestCounts,requestFilter,filteredRequestStatuses,approvedApplicationGrid} from "../lib/membership-requests.ts";
test("Membership counts aggregate every status independently, not page length",()=>{
 const out=membershipRequestCounts([{status:"new",n:"30"},{status:"read",n:3},{status:"approved",n:20},{status:"waitlisted",n:4},{status:"rejected",n:8},{status:"archived",n:1}]);
 assert.deepEqual(out,{total:66,pending:33,new:30,read:3,approved:20,waitlisted:4,rejected:8,archived:1});
 assert.equal(membershipRequestCounts([]).total,0);
 assert.deepEqual(filteredRequestStatuses(requestFilter("pending")),["new","read"]);
 assert.deepEqual(filteredRequestStatuses(requestFilter("approved")),["approved"]);
 assert.equal(requestFilter("' OR 1=1"),"all");
 assert.equal(requestFilter(["approved"]),"all");
});

test("Approved application spreadsheet contains only approved records and preserves IDs as text",()=>{
 const row={full_name:"Sample applicant",student_id:"001234",phone:"01700000000",email:null,subject:"Spring 2027",created_at:new Date("2027-01-01T19:25:00Z"),status:"approved",member_code:"PU-test",message:"Why join? Learn AI"};
 const grid=approvedApplicationGrid([row,{...row,status:"new",full_name:"Pending"},{...row,status:"waitlisted",full_name:"Waitlisted"},{...row,status:"rejected",full_name:"Rejected"},{...row,status:"archived",full_name:"Archived"},{...row,status:"read",full_name:"Read"}]);
 assert.equal(grid.length,2);
 assert.equal(grid[1][1],"001234");assert.equal(grid[1][2],"01700000000");assert.equal(grid[1][6],"approved");assert.equal(grid[1][8],"Why join? Learn AI");
 assert.equal(approvedApplicationGrid([]).length,1);
});
