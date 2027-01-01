import test from "node:test";
import assert from "node:assert/strict";
import { googleAllowed, authorize } from "../lib/server/policy";
import { options, runtimeSuffix } from "../lib/server/db";
import { safeCell, spreadsheet } from "../lib/server/export";
import {
  adminReturn,
  googleAuthenticationStamp,
  googleSessionAgeClaims,
  recentAuth,
  adminSessionWindowMs,
  nextAdminActivity,
  requireFresh,
  sameOrigin,
} from "../lib/server/security";

test("Google verification, allowlist, roles and origin are enforced", () => {
  process.env.ADMIN_EMAILS = "operator@example.invalid";
  process.env.AUTH_URL = "https://club.example.invalid";
  const p = { email: "operator@example.invalid", email_verified: true };
  assert.equal(googleAllowed("google", p), true);
  for (const profile of [
    { ...p, email_verified: false },
    { ...p, email: "other@example.invalid" },
    undefined,
  ])
    assert.equal(googleAllowed("google", profile), false);
  assert.equal(googleAllowed("other", p), false);
  assert.throws(() => authorize("reviewer", "export"));
  assert.throws(() => authorize("editor", "review"));
  assert.throws(() =>
    sameOrigin(
      new Headers({
        host: "club.example.invalid",
        origin: "https://other.example.invalid",
      }),
    ),
  );
  assert.doesNotThrow(() =>
    sameOrigin(
      new Headers({
        host: "club.example.invalid",
        origin: process.env.AUTH_URL!,
      }),
    ),
  );
});
test("isolated schemas and TLS hostname verification are mandatory", () => {
  const u = "mysql://test.puaic_app:dummy@qa.tidbcloud.com:4000/puaic";
  const { ssl } = options(u, "production");
  assert.ok(ssl.rejectUnauthorized && ssl.verifyIdentity);
  assert.throws(() => options(u, "preview"));
  const user = "x".repeat(15) + runtimeSuffix("puaic_preview");
  assert.ok(user.length <= 32);
  const preview = u.replace("test.puaic_app", user) + "_preview";
  assert.equal(options(preview, "preview").user, user);
  assert.throws(() => options(u + "_preview", "preview"));
  assert.throws(() => options(preview.replace("_preview", ""), "production"));
  assert.throws(() =>
    options(u.replace("test.puaic_app", "test.root"), "production"),
  );
  assert.throws(() => options(u + "?ssl=false", "production"));
});
test("Excel and CSV output treat untrusted cells as text", async () => {
  for (const s of ["=3+3", " -2", "\t+7", "\n@a", "＝3", "\u200B=3"])
    assert.equal(safeCell(s)[0], "'");
  const rows = [
    {
      reference: "test",
      status: "pending" as const,
      submitted: "today",
      name: '=1,"2"',
      student: null,
      email: "qa@example.invalid",
      answers: [],
    },
  ];
  const csv = await spreadsheet(rows, "csv");
  assert.ok(typeof csv === "string" && csv.includes('\'=1,""2""'));
  const xlsx = await spreadsheet(rows, "xlsx");
  assert.ok(
    xlsx instanceof ArrayBuffer &&
      Buffer.from(xlsx).subarray(0, 2).toString() === "PK",
  );
});

test("student ID result is consent-gated and contains only name and designation", async () => {
  const { studentPublicDetails } = await import("../lib/server/members");
  let calls = 0;
  const fixture = {
    execute: async (query: string, data: string[]) => {
      calls++;
      assert.match(query, /status='active' AND consent=1/);
      assert.match(query, /SELECT full_name,member_role FROM/);
      assert.equal(data[0], "12345678");
      return [
        [
          {
            full_name: "Synthetic Person",
            member_role: "President",
            email: "not-public@example.invalid",
          },
        ],
        [],
      ];
    },
  } as unknown as import("../lib/server/db").SQL;
  assert.equal(await studentPublicDetails(fixture, "invalid!"), null);
  assert.equal(calls, 0);
  assert.deepEqual(await studentPublicDetails(fixture, " 12345678 "), {
    name: "Synthetic Person",
    role: "President",
  });
  const empty = {
    execute: async () => [[], []],
  } as unknown as import("../lib/server/db").SQL;
  assert.equal(await studentPublicDetails(empty, "12345678"), null);
});

test("Google reauthentication requests a verified claim and fails closed without recent evidence", () => {
  const now = 1700000000000;
  assert.deepEqual(JSON.parse(googleSessionAgeClaims), {
    id_token: { auth_time: { essential: true } },
  });
  assert.equal(googleAuthenticationStamp(now / 1000), now);
  for (const invalid of [undefined, null, "1700000000", Infinity, -1, 0])
    assert.equal(googleAuthenticationStamp(invalid), 0);
  assert.equal(adminSessionWindowMs, 3600000);
  assert.equal(recentAuth(now - 300000, now), true);
  assert.equal(recentAuth(now - 3599999, now), true);
  for (const invalid of [undefined, 0, now - 3600000, now + 1, String(now)])
    assert.equal(recentAuth(invalid, now), false);
  assert.throws(() =>
    requireFresh({ id: "fixture", role: "owner", fresh: false }),
  );
  assert.doesNotThrow(() =>
    requireFresh({ id: "fixture", role: "owner", fresh: true }),
  );
  assert.equal(adminReturn("access"), "/admin/access");
  for (const path of [
    "//other.example",
    "https://other.example",
    "../",
    "access?next=evil",
  ])
    assert.equal(adminReturn(path), "/admin");
});

test("admin activity renews a valid session but cannot revive expired evidence", () => {
  const now = 1700000000000;
  assert.equal(nextAdminActivity(now - 3599999, now), now);
  assert.equal(nextAdminActivity(now - 3600000, now), null);
  assert.equal(nextAdminActivity(undefined, now), null);
  assert.equal(nextAdminActivity(now + 1, now), null);
  const active = nextAdminActivity(now - 1800000, now);
  assert.equal(nextAdminActivity(active, now + 1800000), now + 1800000);
});
