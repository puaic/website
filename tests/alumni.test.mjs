import test from "node:test";
import assert from "node:assert/strict";
import {groupAlumni, alumniRoleLabel} from "../lib/alumni.ts";
test("Alumni role hierarchy and ordering are dynamic and exclude active people",()=>{
 const item=(id,category,title,alumniOrder=100,kind="alumni")=>({id,kind,data:{slug:id,title,category,alumniOrder}});
 const entries=[item("v","vice-president","Sample VP"),item("p2","president","Sample A",20),item("p1","president","Sample B",10),item("mod","moderator","Sample moderator"),item("m","member","Sample member"),item("current","president","Current leader",1,"people")];
 assert.deepEqual(groupAlumni(entries).map(x=>[x.key,x.people.map(p=>p.id)]),[["moderator",["mod"]],["president",["p1","p2"]],["vice-president",["v"]],["member",["m"]]]);
 assert.deepEqual(groupAlumni([]),[]);
 assert.equal(alumniRoleLabel("joint-secretary"),"Former Joint Secretary");
});
