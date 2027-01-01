"use client";
import { useState } from "react";
import { T } from "@/components/Language";
export function ApprovedApplicationExport({preview=false}:{preview?:boolean}) {
  const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
  async function download(format:"csv"|"xlsx") {
    if(preview||busy)return;
    setBusy(true);setMessage("");
    try{
      const result=await fetch("/api/members",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"exportApprovedApplications",format})});
      if(!result.ok){const data=await result.json();setMessage(data.error||"Unable to download approved applications.");return;}
      const url=URL.createObjectURL(await result.blob());
      const a=document.createElement("a");a.href=url;a.download="approved-membership-applications."+format;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);setMessage("Download ready.");
    }catch{setMessage("Unable to download approved applications.");}finally{setBusy(false);}
  }
  return <div className="approvedRequestExport">
    <div><strong><T>Download approved applications</T></strong><small><T>Only approved requests · all campaigns</T></small></div>
    <div className="approvedExportButtons">
      <button type="button" disabled={preview||busy} onClick={()=>download("csv")}><T>CSV</T></button>
      <button type="button" disabled={preview||busy} onClick={()=>download("xlsx")}><T>Excel</T></button>
    </div>
    {message&&<p role="status"><T>{message}</T></p>}
  </div>;
}
