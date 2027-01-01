import test from "node:test";
import assert from "node:assert/strict";
import {adminBangla} from "../lib/admin-bangla";
import {translateCopy} from "../lib/bangla";
test("admin labels use Bangla without changing technical identifiers",()=>{
  for(const label of ["Member records","Events","Settings","Confirm import","Event banner (optional)","Download QR card","Website Content","Full name","Save event","Add member"])
    assert.match(translateCopy(label,adminBangla),/[\u0980-\u09ff]/,label);
  for(const identifier of ["Student ID","Membership ID","QR","Phone / WhatsApp","Email","241620038","student_id,full_name,phone,designation"])
    assert.equal(translateCopy(identifier,adminBangla),identifier);
});
