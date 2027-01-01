import test from "node:test";
import assert from "node:assert/strict";
import { parseSimpleRoster, phoneNumber, memberEdit } from "../lib/members.ts";

const header = "student_id,full_name,phone,designation\n";
test("approved roster accepts text IDs and phone with formatting, preserving leading zeros", () => {
  assert.deepEqual(
    parseSimpleRoster(
      "\uFEFF" + header + `00123456,"  Example, Student  ",01712-345678,\n`,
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
      "Timestamp,Name,Student ID,WhatsApp Number,Other\r\n2027-01-01,Sample,00001234,+880 1712 345678,ignored\r\n",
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
