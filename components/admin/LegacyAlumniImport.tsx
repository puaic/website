"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { T } from "@/components/Language";
export function LegacyAlumniImport(){
 const [busy,setBusy]=useState(false),[result,setResult]=useState("");
 const router=useRouter();
 async function run(){
  if(busy||!confirm("Publish the 15 former committee profiles from the previous club site? Existing alumni entries will not be changed, and the current president is excluded."))return;
  setBusy(true);setResult("");
  try{
    const response=await fetch("/api/cms/alumni-import",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"importLegacyAlumni"})});
    const data=await response.json();
    if(!response.ok){setResult(data.error||"Import failed.");return;}
    setResult(data.added+" profiles published; "+data.skipped+" existing entries skipped.");router.refresh();
  }catch{setResult("Import unavailable. Try again.");}finally{setBusy(false);}
 }
 return <section className="alumniImportBox"><h2><T>Previous committee</T></h2><p><T>Import the 15 verified former profiles from the previous club website, with photos and roles. Batch can be added later. Existing or removed profiles are preserved.</T></p><button type="button" className="btn" disabled={busy} onClick={run}><T>Import former committee</T></button>{result&&<p role="status">{result}</p>}</section>;
}
