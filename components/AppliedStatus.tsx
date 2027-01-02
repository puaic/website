"use client";
import {useSyncExternalStore} from "react";
import {T,useLanguage} from "./Language";
type Kind="event"|"membership";
const event="puaic-submission-received";
const key=(kind:Kind,slug:string)=>`puaic-submitted:${kind}:${slug}`;
export function rememberSubmission(kind:Kind,slug:string){
 if(!slug)return;
 try{localStorage.setItem(key(kind,slug),"1");window.dispatchEvent(new Event(event));}catch{/* Storage may be unavailable. The actual submission is still confirmed by the server. */}
}
function subscribe(notify:()=>void){
 window.addEventListener(event,notify);window.addEventListener("storage",notify);
 return()=>{window.removeEventListener(event,notify);window.removeEventListener("storage",notify)};
}
const server=()=>false;
export function AppliedStatus({kind,slug,label,previewApplied=false}:{kind:Kind;slug:string;label:string;previewApplied?:boolean}){
 const {t}=useLanguage();
 const received=useSyncExternalStore(subscribe,()=>{try{return localStorage.getItem(key(kind,slug))==="1"}catch{return false}},server);
 const applied=previewApplied||received;
 const description=applied?t("Application submitted on this browser; not approval."):undefined;
 return <span className={"openBadge"+(applied?" appliedBadge":"")} title={description} aria-label={description}>{applied?<T>Applied</T>:<T>{label}</T>}</span>;
}
