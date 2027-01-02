"use client";
import {useState} from "react";
import Link from "next/link";
import s from "./foundation.module.css";
export default function PreviewSelection({sessions}:{sessions:{title:string}[]}){
 const [selected,setSelected]=useState<number[]>([]);
 const price=selected.length===sessions.length?200:selected.length*50;
 return <div className={s.selection} id="register-preview">
 <h3>Choose your sessions</h3>
 <p>30 seats per session · BDT 50 each</p>
 <label className={s.option}><input type="checkbox" checked={selected.length===sessions.length} onChange={e=>setSelected(e.target.checked?sessions.map((_,i)=>i):[])}/><span><strong>All five sessions</strong><small>BDT 200 package · Save BDT 50</small></span></label>
 {sessions.map((item,i)=><label key={item.title} className={s.option}><input type="checkbox" checked={selected.includes(i)} onChange={e=>setSelected(prev=>e.target.checked?[...prev,i]:prev.filter(n=>n!==i))}/><span>{i+1}. {item.title}<small>30 seats · BDT 50</small></span></label>)}
 <div className={s.total}><span>{selected.length} selected</span><strong>BDT {price}</strong></div>
 <Link className={s.cta} style={{cursor:"pointer"}} href="/events/foundation-preview/register">Open full registration preview</Link>
 </div>
}
