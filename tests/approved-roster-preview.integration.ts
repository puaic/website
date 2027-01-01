import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db, rows, verifiedTarget } from "../lib/server/db";
import { manage, studentPublicDetails } from "../lib/server/members";
import { exportGrid } from "../lib/server/export";

// Only synthetic test rows, and only against the isolated preview database.
test("approved roster export, missing phone and existing-ID re-import are safe", async (t) => {
  const u = new URL(process.env.DATABASE_URL!);
  assert.equal(process.env.VERCEL_ENV, "preview");
  assert.equal(u.pathname, "/puaic_cms_preview");
  assert.ok(decodeURIComponent(u.username).endsWith(".cms_preview"));
  assert.equal(await verifiedTarget(), "puaic_cms_preview");
  const pool = db();
  const [owner] = await rows<{ id: string }>(pool, "SELECT id FROM admin_users WHERE enabled=1 AND role_name='owner' LIMIT 1");
  assert.ok(owner);
  const actor = { ...owner, role: "owner" as const, fresh: false };
  const stamp = randomUUID().slice(0, 8).toUpperCase();
  const sid = "QA" + stamp, other = "QB" + stamp;
  t.after(async () => {
    try { await pool.execute("UPDATE club_members SET status='archived',consent=0 WHERE student_id IN (?,?)", [sid, other]); }
    finally { await pool.end(); }
  });
  const header = "student_id,full_name,phone,designation";
  const input = {action:"importSimple",term:"QA roster test",consent:true,csv:header + "\n" + sid + ",Synthetic Approved Member,,Panel Member"};
  const preview = await manage(actor, input);
  assert.match(preview.summary || "", /1 new/);
  assert.equal(await studentPublicDetails(pool,sid),null);
  await assert.rejects(manage({...actor,role:"reviewer"},input), /Access denied/);
  await assert.rejects(manage(actor,{...input,consent:false,confirm:preview.digest}), /Preview again/);
  await manage(actor,{...input,confirm:preview.digest});
  assert.deepEqual(await studentPublicDetails(pool,sid), {name:"Synthetic Approved Member",role:"Panel Member"});
  const list = await manage(actor,{action:"list",directory:false,q:sid,page:0,filter:"all"});
  assert.equal(list.items?.[0]?.phone,null);
  const exportRequest = {action:"list",directory:false,q:sid,page:0,filter:"all",format:"csv",importReady:true};
  await assert.rejects(manage({...actor,role:"reviewer"},exportRequest), /Access denied/);
  await assert.rejects(manage(actor,{...exportRequest,directory:true}), /sign-in/);
  const exported = await manage(actor,exportRequest);
  assert.deepEqual(exported.grid?.[0],header.split(","));
  assert.equal(exported.grid?.[1]?.[2],"");
  const roundTrip = await exportGrid(exported.grid!,"csv");
  assert.equal(typeof roundTrip,"string");
  const reimport = await manage(actor,{...input,csv:roundTrip});
  assert.match(reimport.summary || "", /1 existing \(skipped/);
  const fill = {...input,fillMissingPhone:true,csv:header + "\n" + sid + ",Synthetic Approved Member,+880000000000,Panel Member\n" + other + ",Synthetic New Approved,,Panel Member"};
  const fillPlan = await manage(actor,fill);
  assert.match(fillPlan.summary || "", /1 existing missing phones to fill/);
  await manage(actor,{...fill,confirm:fillPlan.digest});
  const updated = await manage(actor,{action:"list",directory:false,q:sid,page:0,filter:"all"});
  assert.equal(updated.items?.[0]?.phone,"+880000000000");
  assert.equal(updated.items?.[0]?.code,list.items?.[0]?.code);
  assert.equal(updated.items?.[0]?.consent,list.items?.[0]?.consent);
  assert.deepEqual(await studentPublicDetails(pool,other), {name:"Synthetic New Approved",role:"Panel Member"});
  const conflict = await manage(actor,{...input,csv:header + "\n" + sid + ",Wrong Name,+880000000001,Panel Member",fillMissingPhone:true});
  assert.match(conflict.summary || "",/1 conflicting identities/);
  await manage(actor,{...input,csv:header + "\n" + sid + ",Wrong Name,+880000000001,Panel Member",fillMissingPhone:true,confirm:conflict.digest});
  assert.deepEqual(await studentPublicDetails(pool,sid),{name:"Synthetic Approved Member",role:"Panel Member"});
});
