import assert from "node:assert/strict";
import test from "node:test";
import { university, universityHosted } from "../lib/members.ts";

test("student self-verification accepts only the university student address", () => {
  const email = "teststudent@student.presidency.edu.bd";
  assert.equal(university(email), true);
  assert.equal(universityHosted(email, "student.presidency.edu.bd"), true);
  assert.equal(universityHosted(email, "presidency.edu.bd"), true);
  assert.equal(universityHosted(email, undefined), false);
  assert.equal(universityHosted(email, "example.com"), false);
  assert.equal(university("teststudent@pu.edu.bd"), false);
  assert.equal(university("teststudent@otherstudent.presidency.edu.bd"), false);
});
