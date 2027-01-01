'use client';
import Image from "next/image";
import { useState } from "react";
import { T } from "./Language";

const interactiveUrl="https://www.openstreetmap.org/export/embed.html?bbox=90.4118%2C23.7940%2C90.4200%2C23.7973&layer=mapnik&marker=23.7964068%2C90.4173839";
export function CampusMap() {
  const [open,setOpen]=useState(false);
  return <figure className="campusMiniMap">
    <div className="campusMapViewport" id="campusMapViewport">
      {open ? <iframe src={interactiveUrl} title="Interactive map of Presidency University, Gulshan-2" className="campusMapFrame" loading="lazy" referrerPolicy="no-referrer" /> : <Image src="/campus-gulshan-map.webp" alt="Map of Presidency University, Gulshan-2 and surrounding roads" width={760} height={306} unoptimized className="campusMapImage"/>}
    </div>
    <figcaption><button type="button" className="campusMapToggle" aria-controls="campusMapViewport" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><T>{open?"Back to static map":"Open interactive map"}</T></button><a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></figcaption>
  </figure>;
}
