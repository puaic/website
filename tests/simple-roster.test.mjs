import test from "node:test";
import assert from "node:assert/strict";
import { parseSimpleRoster, phoneNumber, memberEdit, planApprovedRoster } from "../lib/members.ts";

const header = "student_id,full_name,phone,designation\n";
test("approved roster accepts text IDs and phone with formatting, preserving leading zeros", () => {
  assert.deepEqual(
    parseSimpleRoster(
      "\uFEFF" + header + `00123456,"  Example, Student  ",01712-345678,General Member\n`,
    ),
    [
      {
        student_id: "00123456",
        full_name: "Example, Student",
        phone: "01712345678",
        designation: "General Member",
      },
    ],
  );
  assert.deepEqual(
    parseSimpleRoster(
      "Timestamp,Name,Student ID,WhatsApp Number,Designation,Other\r\n2027-01-01,Sample,00001234,+880 1712 345678,General Member,ignored\r\n",
    ),
    [
      {
        student_id: "00001234",
        full_name: "Sample",
        phone: "+8801712345678",
        designation: "General Member",
      },
    ],
  );
});
test("approved roster rejects duplicates, invalid IDs, missing name, malformed phone and ambiguous columns", () => {
  for (const csv of [
    header + "00123456,A,01712345678,\n00123456,B,01700000000,",
    header + "1.23E+09,A,01712345678,",
    header + "00123456,,01712345678,",
    header + "00123456,A,abc,",
    header + '00123456,"unclosed,01712345678,',
    "Student ID,ID,Name,Phone\n00123456,00123456,Sample,01712345678",
  ])
    assert.throws(() => parseSimpleRoster(csv));
});
test("member record accepts an ID and phone instead of email, with legacy email retained", () => {
  const data = {
    full_name: "Synthetic Person",
    student_id: "00123456",
    phone: "01712345678",
    email: null,
    department: "",
    term: "Spring 2027",
    member_role: "General Member",
    consent: false,
  };
  assert.equal(memberEdit.safeParse(data).success, true);
  assert.equal(memberEdit.safeParse({ ...data, phone: null }).success, false);
  assert.equal(
    memberEdit.safeParse({
      ...data,
      email: "legacy@example.invalid",
      phone: null,
    }).success,
    true,
  );
  assert.equal(phoneNumber.parse("+880 1712-345678"), "+8801712345678");
});

test("approved roster blank phone is optional, invalid phone and missing designation still fail", () => {
  const csv = header + "00123456,Sample,,Panel Member";
  assert.throws(() => parseSimpleRoster(csv, false));
  assert.deepEqual(parseSimpleRoster(csv), [{student_id:"00123456",full_name:"Sample",phone:null,designation:"Panel Member"}]);
  assert.throws(() => parseSimpleRoster(header + "00123456,Sample,not-a-number,Panel Member", true));
  assert.throws(() => parseSimpleRoster(header + "00123456,Sample,,", true));
  assert.deepEqual(parseSimpleRoster("student_id,full_name,designation\n00123456,Sample,Panel Member"), [{student_id:"00123456",full_name:"Sample",phone:null,designation:"Panel Member"}]);
});
test("existing student IDs are skipped without updating data; conflicts remain visible", () => {
  const input = parseSimpleRoster(header + "00123456,Md. Sample,,Panel Member\n00123457,New Student,,Panel Member\n00123458,Incorrect Name,,Panel Member", true);
  const old = [
    {student_id:"00123456",full_name:"Md Sample", phone:"01712345678",code:"old",revision:3,status:"active"},
    {student_id:"00123458",full_name:"Correct Name",phone:"01799999999",code:"other",revision:2,status:"inactive"},
  ];
  const plan = planApprovedRoster(input, old);
  assert.equal(plan[0].old.code,"old");
  assert.equal(plan[0].conflict,false);
  assert.equal(plan[1].old,null);
  assert.equal(plan[1].phone,null);
  assert.equal(plan[2].old.code,"other");
  assert.equal(plan[2].conflict,true);
  assert.equal(plan.filter(r=>!r.old).length,1);
});

test("approved roster accepts a protected exported international phone and cannot treat zero as missing", () => {
  assert.equal(parseSimpleRoster(header + "00123456,Sample,'+8801712345678,Panel Member")[0].phone, "+8801712345678");
  assert.throws(() => parseSimpleRoster(header + "00123456,Sample,00000000000,Panel Member"));
});
