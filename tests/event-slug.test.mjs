import assert from "node:assert/strict";
import test from "node:test";
import { eventSlug } from "../lib/event-slug.ts";

test("event links follow titles and avoid existing and reserved routes", () => {
  const taken = new Set(["titanic", "titanic-2", "demo-workshop"]);
  assert.equal(eventSlug("  ", taken), "");
  assert.equal(eventSlug("Machine Learning Bootcamp 2026", taken), "machine-learning-bootcamp-2026");
  assert.equal(eventSlug("Café & AI — What's next?", taken), "cafe-ai-whats-next");
  assert.equal(eventSlug("Titanic", taken), "titanic-3");
  assert.equal(eventSlug("Demo Workshop", taken), "demo-workshop-2");
  const bangla = eventSlug("কৃত্রিম বুদ্ধিমত্তা ২০২৬", taken);
  assert.match(bangla, /^event-[a-z0-9]+$/);
  assert.equal(eventSlug("কৃত্রিম বুদ্ধিমত্তা ২০২৬", taken), bangla);
  const long = "a".repeat(87) + " abcdef";
  taken.add(eventSlug(long, taken));
  assert.equal(eventSlug(long, taken), "a".repeat(87) + "-2");
});
