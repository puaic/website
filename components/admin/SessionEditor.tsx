"use client";
import {T} from "@/components/Language";
import {EventSession, EventSessionTheme} from "@/lib/events";
import {themeLabels, sessionThemes, SessionArt, themeColors} from "@/components/SessionArt";
import {ImageUpload, PhotoPreview} from "./ImageUpload";
import {ArrowUp,ArrowDown,Trash2,Plus} from "lucide-react";
export function SessionEditor({sessions,onChange,posters,uploadAvailable=false,onBusy,busy=false,onUploaded}:{sessions:EventSession[];onChange:(sessions:EventSession[])=>void;posters:{id:string;alt:string}[];uploadAvailable?:boolean;onBusy:(v:boolean)=>void;busy?:boolean;onUploaded:(image:{id:string;alt:string})=>void}){
 function update(id:string,next:Partial<EventSession>){onChange(sessions.map(s=>s.id===id?{...s,...next}:s))}
 function move(index:number,to:number){const next=[...sessions];next.splice(to,0,...next.splice(index,1));onChange(next)}
 return <section className="opBox"><h2><T>Session series</T></h2><p><T>Add one or more sessions with separate seat limits and fees. Leave session dates blank until confirmed. Registrations for all selected sessions use a single form.</T></p>
 {sessions.map((item,i)=><div className="opField" key={item.id}><div className="opSub"><strong>Session {i+1} · {item.title||"New session"}</strong><div className="opButtons"><button type="button" aria-label={"Move session "+(i+1)+" up"} disabled={busy||!i} onClick={()=>move(i,i-1)}><ArrowUp size={16}/></button><button type="button" aria-label={"Move session "+(i+1)+" down"} disabled={busy||i===sessions.length-1} onClick={()=>move(i,i+1)}><ArrowDown size={16}/></button><button type="button" aria-label={"Remove session "+(i+1)} disabled={busy} onClick={()=>onChange(sessions.filter(s=>s.id!==item.id))}><Trash2 size={16}/></button></div></div>
 <details open={i===0||!item.title}><summary style={{cursor:"pointer",fontWeight:650,color:"#315a8b",margin:"5px 0 10px"}}>Edit details · {item.capacity} seats · BDT {item.fee}</summary><label>Session title<input required maxLength={95} value={item.title} onChange={e=>update(item.id,{title:e.target.value})}/></label>
 <label>Short description<textarea required maxLength={500} rows={2} value={item.summary} onChange={e=>update(item.id,{summary:e.target.value})}/></label>
 <label>Hands-on activity<textarea maxLength={500} rows={2} value={item.practice||""} onChange={e=>update(item.id,{practice:e.target.value})}/></label>
 <div className="opPair"><label>Session date (optional)<input type="date" value={item.date||""} onChange={e=>update(item.id,{date:e.target.value})}/></label><label>Duration (minutes)<input required type="number" min={15} max={720} value={item.minutes} onChange={e=>update(item.id,{minutes:Number(e.target.value)})}/></label></div>
 <div className="opPair"><label>Seat limit<input required type="number" min={1} max={2000} value={item.capacity} onChange={e=>update(item.id,{capacity:Number(e.target.value)})}/></label><label>Fee (BDT)<input required type="number" min={0} max={100000} value={item.fee} onChange={e=>update(item.id,{fee:Number(e.target.value)})}/></label></div>
 <label>Topics / tools<input value={item.tools||""} maxLength={120} onChange={e=>update(item.id,{tools:e.target.value})}/></label>
 <label>Illustration<select value={item.theme} onChange={e=>update(item.id,{theme:e.target.value as EventSessionTheme})}>{sessionThemes.map(t=><option key={t} value={t}>{themeLabels[t]}</option>)}</select></label>
 <div style={{maxWidth:190,borderRadius:10,overflow:"hidden",background:themeColors[item.theme]}}>{item.image?<PhotoPreview src={item.image} alt={item.alt||item.title}/>:<SessionArt theme={item.theme}/>}</div>
 <label>Custom picture (optional)<select value={item.image||""} disabled={busy} onChange={e=>update(item.id,{image:e.target.value,alt:posters.find(p=>p.id===e.target.value)?.alt||""})}><option value="">Use illustration</option>{[...posters,...(item.image&&!posters.some(p=>p.id===item.image)?[{id:item.image,alt:item.alt||"Current image"}]:[])].filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i).map(p=><option key={p.id} value={p.id}>{p.alt}</option>)}</select></label>
 <ImageUpload available={uploadAvailable&&!busy} onBusy={onBusy} onUploaded={image=>{onUploaded(image);update(item.id,{image:image.id,alt:image.alt})}}/>
 </details></div>)}
 <button type="button" className="btn compact" disabled={busy||sessions.length>=20} onClick={()=>onChange([...sessions,{id:crypto.randomUUID(),title:"",summary:"",theme:"general",minutes:120,capacity:30,fee:0}])}><Plus size={16}/> Add session</button>
 </section>
}
