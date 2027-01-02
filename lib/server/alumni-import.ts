import "server-only";
import { randomUUID } from "node:crypto";
import { legacyAlumni } from "../alumni-legacy";
import { validateContent } from "./cms-schema";
import { Problem, rows, transaction, verifiedTarget } from "./db";
import type { Actor } from "./security";

// One-time import of published legacy profiles. Existing drafts, edits and deleted
// records are never changed or resurrected, including after a second import.
export async function importLegacyAlumni(actor: Actor) {
  if (actor.role !== "owner") throw new Problem("Owner permission required.", 403);
  await verifiedTarget();
  const validated=legacyAlumni.map(i=>({...i,data:validateContent("alumni",i.data)}));
  return transaction(async c=>{
    const [state]=await rows<{generation:number}>(c,"SELECT generation FROM cms_state WHERE singleton=1 FOR UPDATE");
    if(!state)throw new Problem("Content store is not ready.",503);
    const ids=validated.map(i=>i.id), slugs=validated.map(i=>i.data.slug);
    const existing=await rows<{id:string}>(c,"SELECT id FROM cms_documents WHERE id IN ("+ids.map(()=>"?").join(",")+")",ids);
    const taken=await rows<{slug:string}>(c,"SELECT slug FROM cms_routes WHERE kind='alumni' AND slug IN ("+slugs.map(()=>"?").join(",")+")",slugs);
    const drafts=await rows<{slug:string}>(c,"SELECT JSON_UNQUOTE(JSON_EXTRACT(v.payload,'$.slug')) AS slug FROM cms_documents d JOIN cms_versions v ON v.doc_id=d.id AND v.revision=d.version_no WHERE d.kind='alumni'");
    const pending=validated.filter(i=>!existing.some(e=>e.id===i.id)&&!taken.some(e=>e.slug===i.data.slug)&&!drafts.some(e=>e.slug===i.data.slug));
    if(!pending.length)return {added:0,skipped:validated.length};
    await c.execute("INSERT INTO cms_documents (id,kind,version_no,live_version,deleted_at,updated_at,updated_by) VALUES "+pending.map(()=>"(?, 'alumni', 1, 1, NULL, UTC_TIMESTAMP(3), ?)").join(","),pending.flatMap(i=>[i.id,actor.id]));
    await c.execute("INSERT INTO cms_versions (doc_id,revision,payload,author_id,created_at) VALUES "+pending.map(()=>"(?,1,?,?,UTC_TIMESTAMP(3))").join(","),pending.flatMap(i=>[i.id,JSON.stringify(i.data),actor.id]));
    await c.execute("INSERT INTO cms_routes (kind,slug,doc_id) VALUES "+pending.map(()=>"('alumni',?,?)").join(","),pending.flatMap(i=>[i.data.slug,i.id]));
    await c.execute("INSERT INTO admin_audit VALUES "+pending.map(()=>"(?,?,?,?,UTC_TIMESTAMP(3))").join(","),pending.flatMap(i=>[randomUUID(),actor.id,"cms.import.alumni",i.id]));
    await c.query("UPDATE cms_state SET generation=generation+1 WHERE singleton=1");
    return {added:pending.length,skipped:validated.length-pending.length};
  });
}
