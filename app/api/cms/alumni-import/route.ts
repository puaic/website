import { currentAdmin } from "@/lib/server/auth";
import { cmsEnabled } from "@/lib/server/cms";
import { fail, Problem } from "@/lib/server/db";
import { bodyOf, limit } from "@/lib/server/security";
import { importLegacyAlumni } from "@/lib/server/alumni-import";
import { invalidatePublic } from "@/lib/server/public-cache";
import { revalidatePath } from "next/cache";
export async function POST(req:Request) {
  if(!cmsEnabled())return new Response(null,{status:404});
  try {
    const actor=await currentAdmin();
    if(!actor || actor.role!=="owner")throw new Problem("Owner sign-in required.",403);
    const body=await bodyOf(req);
    if(!body||typeof body!=="object"||!("action" in body)||body.action!=="importLegacyAlumni")throw new Problem("Check your request.");
    await limit(req.headers,"alumni-import"+actor.id,5);
    const result=await importLegacyAlumni(actor);
    invalidatePublic("content");revalidatePath("/","layout");
    return Response.json(result,{headers:{"Cache-Control":"private, no-store"}});
  }catch(error){return fail(error);}
}
