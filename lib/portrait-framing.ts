export type PortraitFraming={photoZoom?:number;photoPanX?:number;photoPanY?:number};
export function isMaskedPortrait(d:{image?:string}){return d.image==="/alumni/md-joynal-abedin.webp";}
export function frameValues(d:PortraitFraming,masked=false){
 const z=Math.max(100,Math.min(220,d.photoZoom??(masked?130:100)));
 const limit=masked?60:Math.floor((z-100)/2);
 const clamp=(v:number)=>Math.max(-limit,Math.min(limit,v));
 return {zoom:z,x:clamp(d.photoPanX??0),y:clamp(d.photoPanY??(masked?22:0)),limit};
}
export function portraitTransform(d:PortraitFraming,masked=false){
 if(!masked && d.photoZoom===undefined && d.photoPanX===undefined && d.photoPanY===undefined)return undefined;
 const {zoom,x,y}=frameValues(d,masked);
 return "translate("+x+"%, "+y+"%) scale("+zoom/100+")";
}
