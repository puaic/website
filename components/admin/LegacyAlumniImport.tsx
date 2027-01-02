"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { T } from "@/components/Language";
export function LegacyAlumniImport({preview=false}:{preview?:boolean}={}){
 const [busy,setBusy]=useState(false),[result,setResult]=useState("");
 const router=useRouter();
 const dialog=useRef<HTMLDialogElement>(null);
 async function run(){
  if(busy||preview)return;
  dialog.current?.close();
  setBusy(true);setResult("");
  try{
    const response=await fetch("/api/cms/alumni-import",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"importLegacyAlumni"})});
    const data=await response.json();
    if(!response.ok){setResult(data.error||"Import failed.");return;}
    setResult(data.added+" profiles published; "+data.skipped+" existing entries skipped.");router.refresh();
  }catch{setResult("Import unavailable. Try again.");}finally{setBusy(false);}
 }
 return <section className="alumniImportBox"><h2><T>Previous committee</T></h2><p><T>Import the 15 verified former profiles from the previous club website, with photos and roles. Batch can be added later. Existing or removed profiles are preserved.</T></p><button type="button" className="btn" disabled={busy} onClick={()=>dialog.current?.showModal()}><T>Import former committee</T></button>{result&&<p role="status">{result}</p>}
 <dialog ref={dialog} className="alumniImportDialog" aria-labelledby="legacy-import-title" aria-describedby="legacy-import-description">
   <h2 id="legacy-import-title"><T>Publish former committee?</T></h2>
   <p id="legacy-import-description"><T>Import the 15 verified former profiles and photos from the previous club site. Existing and removed records are preserved, and the current president is excluded.</T></p>
   <div className="importDialogActions"><button type="button" autoFocus onClick={()=>dialog.current?.close()}><T>Cancel</T></button><button type="button" className="btn" disabled={preview||busy} onClick={run}><T>Publish profiles</T></button></div>
 </dialog></section>;
}
