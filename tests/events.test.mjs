import assert from "node:assert/strict";
import test from "node:test";
import {
  phase,
  availability,
  validate,
  events,
  bySlug,
  date,
} from "../lib/events.ts";
const time = Date.parse("2026-01-01T00:00:00Z");
const e = {
  published: true,
  open: true,
  start: "2026-01-02T00:00:00Z",
  end: "2026-01-02T01:00:00Z",
};
test("date boundaries in Dhaka", () => {
  assert.equal(phase(e, time), "Upcoming");
  assert.equal(phase(e, Date.parse(e.start)), "Ongoing");
  assert.equal(phase(e, Date.parse(e.end)), "Past");
  assert.match(date(e.start), /06:00/);
});
test("capacity, deadline, cancellations and unpublished states", () => {
  for (const [options, state] of [
    [{}, "Registration open"],
    [{ published: false }, "Registration closed"],
    [{ cancelled: true }, "Cancelled"],
    [{ capacity: 1, booked: 1 }, "Fully booked"],
    [{ deadline: new Date(time).toISOString() }, "Registration closed"],
    [{ opens: e.start }, "Opening soon"],
    [{ archived: true }, "Registration closed"],
  ]) {
    assert.equal(availability({ ...e, ...options }, time), state);
  }
});
test("only archived club material is currently public", () => {
  assert.equal(bySlug("demo-workshop"), undefined);
  assert.equal(new Set(events.map((e) => e.slug)).size, events.length);
  for (const e of events) assert.equal(availability(e), "Registration closed");
});
test("field validation rejects invalid choices and missing consent", () => {
  for (const [kind, values, extra] of [
    ["consent", [], { required: true }],
    ["email", ["bad"]],
    ["tel", ["test"]],
    ["url", ["invalid"]],
    ["number", ["-1"], { min: 0 }],
    ["checkboxes", ["x"], { options: ["a"] }],
    ["text", ["xx"], { max: 1 }],
  ]) {
    assert.ok(validate({ kind, ...extra }, values));
  }
  assert.equal(validate({ kind: "email" }, ["sample@test.example"]), "");
});
