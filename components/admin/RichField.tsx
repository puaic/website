"use client";
import { useRef } from "react";
export function RichField({value,onChange}: {value:string;onChange:(v:string)=>void}) {
  const ref=useRef<HTMLTextAreaElement>(null);
  function insert(before:string,after="") {
    const el=ref.current;
    if(!el)return;
    const start=el.selectionStart,end=el.selectionEnd;
    const selected=value.slice(start,end);
    onChange(value.slice(0,start)+before+selected+after+value.slice(end));
    requestAnimationFrame(()=>{el.focus();el.setSelectionRange(start+before.length,start+before.length+selected.length)});
  }
  return <span className="richField">
    <span role="group" aria-label="Text formatting" className="opButtons">
      <button type="button" onClick={()=>insert("\n\n")}>Paragraph</button>
      <button type="button" onClick={()=>insert("**","**")}>Bold</button>
      <button type="button" onClick={()=>insert("*","*")}>Italic</button>
      <button type="button" onClick={()=>insert("\n- ")}>List</button>
      <button type="button" onClick={()=>insert("[","](https://example.com)")}>Link</button>
    </span>
    <textarea ref={ref} aria-label="Formatted text" rows={6} value={value} onChange={e=>onChange(e.target.value)}/>
    <small>Use the toolbar or Markdown. Preview before publishing. Links use HTTPS or a site path.</small>
  </span>;
}
