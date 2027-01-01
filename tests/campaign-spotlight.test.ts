import assert from "node:assert/strict";
import test from "node:test";
import { activeCampaigns } from "../lib/campaign-spotlight";
import type { Publication } from "../lib/cms";
const now = Date.UTC(2030, 0, 1);
const at = (delta: number) => new Date(now + delta).toISOString();
const item = (id: string, start: string, end: string, kind: Publication["kind"] = "campaign"): Publication =>
  ({ id, kind, data: { title: id, slug: id, start, end, questions: "private form fields" } });
test("only currently open published campaign windows, earliest closing first, public fields only", () => {
  const result = activeCampaigns([
    item("closed", at(-1000), at(0)),
    item("later", at(1), at(5000)),
    item("open-second", at(-1000), at(2000)),
    item("open-first", at(0), at(1000)),
    item("other", at(-1000), at(1000), "event"),
    item("invalid", "invalid", at(1000)),
  ], now);
  assert.deepEqual(result, [
    { title: "open-first", slug: "open-first", start: at(0), end: at(1000) },
    { title: "open-second", slug: "open-second", start: at(-1000), end: at(2000) },
  ]);
  assert.deepEqual(activeCampaigns([], now), []);
});
