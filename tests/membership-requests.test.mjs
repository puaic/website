import test from "node:test";
import assert from "node:assert/strict";
import {membershipRequestCounts,requestFilter,filteredRequestStatuses} from "../lib/membership-requests.ts";
test("Membership counts aggregate every status independently, not page length",()=>{
 const out=membershipRequestCounts([{status:"new",n:"30"},{status:"read",n:3},{status:"approved",n:20},{status:"waitlisted",n:4},{status:"rejected",n:8},{status:"archived",n:1}]);
 assert.deepEqual(out,{total:66,pending:33,new:30,read:3,approved:20,waitlisted:4,rejected:8,archived:1});
 assert.equal(membershipRequestCounts([]).total,0);
 assert.deepEqual(filteredRequestStatuses(requestFilter("pending")),["new","read"]);
 assert.deepEqual(filteredRequestStatuses(requestFilter("approved")),["approved"]);
 assert.equal(requestFilter("' OR 1=1"),"all");
 assert.equal(requestFilter(["approved"]),"all");
});
