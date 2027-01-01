import test from "node:test";
import assert from "node:assert/strict";
import { translateCopy, normalizeCopy } from "../lib/bangla.ts";

test("Bangla translates public wording without rewriting identifiers or form values", () => {
  assert.equal(translateCopy("Membership"), "সদস্যপদ");
  assert.equal(translateCopy("Student ID"), "Student ID");
  assert.equal(translateCopy("Student ID *"), "Student ID *");
  assert.equal(translateCopy("00123456"), "00123456");
  assert.equal(translateCopy("puaic@pu.edu.bd"), "puaic@pu.edu.bd");
  assert.equal(translateCopy("Past · Registration closed"), "শেষ হয়েছে · নিবন্ধন বন্ধ");
  assert.equal(translateCopy("A new club page", {[normalizeCopy("A new club page")]:"ক্লাবের নতুন পেজ"}), "ক্লাবের নতুন পেজ");
});
