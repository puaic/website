"use client";
import { T } from "@/components/Language";
import type { Content } from "@/lib/cms";
import { frameValues,isMaskedPortrait } from "@/lib/portrait-framing";
import { AlumniProfileCard } from "../Alumni";
import { Monogram } from "../Monogram";
import { identity } from "@/lib/roster";
export function PortraitControls({kind,data,onChange}:{kind:"people"|"alumni";data:Content;onChange:(change:Partial<Content>)=>void}){
 const masked=isMaskedPortrait(data);
 const {zoom,x,y,limit}=frameValues(data,masked);
 const update=(z:number,dx:number,dy:number)=>{
  const v=frameValues({photoZoom:z,photoPanX:dx,photoPanY:dy},masked);
  onChange({photoZoom:v.zoom,photoPanX:v.x,photoPanY:v.y});
 };
 return <section className="portraitControls" aria-label="Photo framing">
  <div className="portraitPreviewCard">{kind==="alumni"?<AlumniProfileCard data={data}/>:<Monogram person={identity({id:"new",kind:"people",data})}/>}</div>
  <div className="portraitControlFields"><h3><T>Photo framing</T></h3><p><T>Adjust the preview. The original photograph stays unchanged. Save and publish after framing.</T></p>
    <label><T>Zoom</T> · {zoom}%<input aria-label="Zoom" type="range" min={100} max={220} step={1} value={zoom} onChange={e=>update(Number(e.target.value),x,y)}/></label>
    <label><T>Horizontal position</T> · {x}%<input aria-label="Horizontal position" type="range" min={-limit} max={limit||1} value={x} disabled={!limit} onChange={e=>update(zoom,Number(e.target.value),y)}/></label>
    <label><T>Vertical position</T> · {y}%<input aria-label="Vertical position" type="range" min={-limit} max={limit||1} value={y} disabled={!limit} onChange={e=>update(zoom,x,Number(e.target.value))}/></label>
    <button type="button" onClick={()=>update(masked?130:100,0,masked?22:0)}><T>Reset framing</T></button>
  </div>
 </section>;
}
