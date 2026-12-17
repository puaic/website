import {published} from "@/lib/server/cms";
import {currentAdmin} from "@/lib/server/auth";
import {verifiedTarget} from "@/lib/server/db";
import {deliver} from "@/lib/server/media";
import {references} from "@/lib/cms";
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 try{const {id}=await params;
 if(!/^[a-f0-9-]{36}$/.test(id))throw Error();
 await verifiedTarget();const site=await published();
 if(site.offline)throw Error();
 if(site.items.some(i=>i.kind==="settings"&&i.data.maintenance)||!site.items.some(i=>references(i.data).includes("/api/media/"+id))){
 const actor=await currentAdmin();if(!actor||actor.role==="reviewer")throw Error();
 }
 return await deliver(id);
 }catch{return new Response(null,{status:404,headers:{"Cache-Control":"private, no-store"}})}
}
