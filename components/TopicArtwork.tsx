"use client";
import { useId } from "react";

const scatter = [[88,167],[122,144],[150,157],[172,116],[204,129],[232,91],[260,101],[278,69]];
const layers = [[126,[83,133,183]],[256,[58,108,158,208]],[386,[58,108,158,208]],[516,[108,158]]] as const;
const star = (x:number,y:number,r:number) => `M${x} ${y-r} Q${x+4} ${y-4} ${x+r} ${y} Q${x+4} ${y+4} ${x} ${y+r} Q${x-4} ${y+4} ${x-r} ${y} Q${x-4} ${y-4} ${x} ${y-r}Z`;
export function TopicArtwork({index}:{index:number}) {
  const id=useId();
  const fill=`url(#${id}-glass)`;
  const plate=(x:number,y:number,w:number,h:number) => <rect x={x} y={y} width={w} height={h} rx="15" fill={fill} stroke="currentColor" strokeOpacity=".45"/>;
  const arrow=(x:number,y:number) => <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity=".8"><path d={`M${x-18} ${y}h36m-8-7 8 7-8 7`} fill="none"/></g>;
  return (
    <svg className="topicArtwork" viewBox="0 0 640 260" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id+"-glass"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="currentColor" stopOpacity=".2"/><stop offset="1" stopColor="currentColor" stopOpacity=".035"/></linearGradient>
        <radialGradient id={id+"-halo"}><stop stopColor="currentColor" stopOpacity=".18"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="320" cy="130" rx="294" ry="140" fill={`url(#${id}-halo)`}/>
      <g stroke="currentColor" strokeOpacity=".065" strokeWidth="1">
        {Array.from({length:11},(_,i)=><path key={"v"+i} d={`M${45+i*55} 14V246`}/>)}
        {Array.from({length:5},(_,i)=><path key={"h"+i} d={`M20 ${28+i*51}H620`}/>)}
      </g>
      {index===0 && <g>
        {plate(42,38,282,182)}
        <path d="M70 61V191H304M76 181Q176 143 284 70" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="6 5"/>
        {scatter.map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i===6?6:5} fill="currentColor" opacity={i%3===0?.65:1}/>)}
        <circle cx="294" cy="62" r="12" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="294" cy="62" r="4" fill="currentColor"/>
        {arrow(351,130)}
        {plate(382,52,212,154)}
        <rect x="401" y="71" width="174" height="99" rx="6" fill="#081530" stroke="currentColor" strokeOpacity=".5"/>
        <path d="M416 149L453 127 483 134 523 98 560 84" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="560" cy="84" r="7" fill="currentColor"/><path d="M436 188h104" stroke="currentColor" strokeOpacity=".5" strokeWidth="6" strokeLinecap="round"/>
      </g>}
      {index===1 && <g>
        {layers.slice(0,-1).flatMap(([x,ys],i)=>ys.flatMap((y,j)=>layers[i+1][1].map((next,k)=><path key={i+"-"+j+"-"+k} d={`M${x} ${y}L${layers[i+1][0]} ${next}`} stroke="currentColor" strokeOpacity={(j+k)%3===0?".55":".16"} strokeWidth={(j+k)%3===0?2:1.2}/>)))}
        {layers.map(([x,ys],i)=><g key={i}>{ys.map((y,j)=><g key={j}><circle cx={x} cy={y} r="19" fill="#0c193d" stroke="currentColor" strokeWidth="2"/><circle cx={x} cy={y} r="7" fill="currentColor" opacity={(i+j)%2===0?1:.4}/></g>)}</g>)}
        <path d="M79 43v180m484-180v180" stroke="currentColor" strokeOpacity=".35" strokeDasharray="4 6"/>
        <path d="M68 130h20m464 0h20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      </g>}
      {index===2 && <g>
        {plate(35,43,183,171)}
        <rect x="65" y="97" width="124" height="84" rx="12" fill="#0a1938" stroke="currentColor" strokeWidth="2"/><path d="M89 97l12-17h42l13 17" fill={fill} stroke="currentColor" strokeWidth="2"/>
        <circle cx="127" cy="139" r="31" fill="#0b2244" stroke="currentColor" strokeWidth="3"/><circle cx="127" cy="139" r="19" fill={fill} stroke="currentColor" strokeOpacity=".6"/><circle cx="119" cy="131" r="6" fill="currentColor"/>
        {arrow(251,130)}
        {plate(284,28,320,204)}
        <rect x="300" y="44" width="288" height="172" rx="8" fill="#0b2244"/>
        <path d="M301 171l72-61 60 42 56-70 99 85v49H301Z" fill="currentColor" opacity=".24"/><circle cx="536" cy="84" r="24" fill="currentColor" opacity=".6"/>
        <rect x="331" y="115" width="72" height="75" rx="5" fill="none" stroke="#8cf3d6" strokeWidth="2.5"/><rect x="476" y="59" width="90" height="107" rx="5" fill="none" stroke="currentColor" strokeWidth="2.5"/>
        <path d="M332 110h30m114-56h33" stroke="#8cf3d6" strokeWidth="6" strokeLinecap="round"/>
        <path d="M312 202h264" stroke="currentColor" opacity=".5" strokeDasharray="4 5"/>
      </g>}
      {index===3 && <g>
        {plate(42,48,242,166)}
        <path d="M64 62h168a13 13 0 0113 13v46a13 13 0 01-13 13H98l-22 20v-20H64a13 13 0 01-13-13V75a13 13 0 0113-13Z" fill="#16325c" stroke="currentColor" strokeWidth="2"/>
        {[86,105].map((y,i)=><path key={y} d={`M79 ${y}h${i===0?142:108}`} stroke="currentColor" strokeWidth="5" strokeLinecap="round" opacity=".8"/>)}
        {[67,119,171,223].map((x,i)=><rect key={x} x={x} y="174" width="37" height="17" rx="5" fill="currentColor" opacity={.25+i*.13}/>)}
        {arrow(319,130)}
        {plate(355,48,244,166)}
        <circle cx="389" cy="87" r="15" fill="currentColor" opacity=".8"/>
        <path d="M421 69h151a12 12 0 0112 12v73a12 12 0 01-12 12H440l-19 19v-19a12 12 0 01-12-12V81a12 12 0 0112-12Z" fill="#162f56" stroke="currentColor" strokeWidth="2"/>
        {[92,111,130,149].map((y,i)=><path key={y} d={`M431 ${y}h${[123,99,138,69][i]}`} stroke="currentColor" strokeWidth="4" opacity=".6" strokeLinecap="round"/>)}
      </g>}
      {index===4 && <g>
        {plate(40,48,226,168)}
        <rect x="57" y="65" width="192" height="131" rx="8" fill="#0a1939"/>
        {[83,108,133,158,183].map((y)=><path key={y} d={`M65 ${y}h176`} stroke="currentColor" strokeOpacity=".25"/>)}
        {[85,129,173,217].map(x=><path key={x} d={`M${x} 72v118`} stroke="currentColor" strokeOpacity=".25"/>)}
        {[80,114,145,188].map((x,i)=><rect key={x} x={x} y={89+i*22} width="33" height="8" rx="3" fill="currentColor" opacity=".75"/>)}
        {arrow(297,130)}
        {plate(328,34,270,190)}
        <path d="M354 59v141H577" stroke="currentColor" strokeWidth="2" fill="none"/>
        {[78,100,58,121,148].map((h,i)=><rect key={i} x={370+i*40} y={200-h*.86} width="25" height={h*.86} rx="3" fill="currentColor" opacity={.3+i*.13}/>)}
        <path d="M380 134L421 116 461 133 501 90 541 66" stroke="currentColor" strokeWidth="3" fill="none" strokeLinejoin="round"/>
        {[ [380,134],[421,116],[461,133],[501,90],[541,66] ].map(([x,y])=><circle key={x} cx={x} cy={y} r="5" fill="currentColor"/>)}
      </g>}
      {index===5 && <g>
        {plate(34,71,190,116)}
        <path d="M57 98l15 13-15 13m26 2h58" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M59 149h135m-135 16h98" stroke="currentColor" strokeOpacity=".55" strokeWidth="4" strokeLinecap="round"/>
        {arrow(251,130)}
        <circle cx="319" cy="130" r="43" fill={fill} stroke="currentColor" strokeWidth="2"/>
        <path d={star(319,130,29)} fill="currentColor"/>
        <path d={star(352,82,10)} fill="currentColor" opacity=".7"/>
        {arrow(389,130)}
        {plate(421,30,176,95)}{plate(421,137,176,95)}
        <path d="M438 108l38-33 30 23 36-41 39 51Z" fill="currentColor" opacity=".36"/><circle cx="479" cy="56" r="9" fill="currentColor"/>
        <path d="M442 167l17 13-17 13m38-25h92m-92 19h71m-71 19h86" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      </g>}
      {index===6 && <g>
        <ellipse cx="321" cy="225" rx="142" ry="16" fill="currentColor" opacity=".13"/>
        <g fill="none" stroke="currentColor" opacity=".5" strokeWidth="2" strokeDasharray="5 7"><path d="M197 90q-50 40 0 84M173 63q-80 67 0 138M443 90q50 40 0 84M467 63q80 67 0 138"/></g>
        <rect x="235" y="120" width="170" height="88" rx="24" fill="#132b4e" stroke="currentColor" strokeWidth="2.5"/>
        <rect x="260" y="127" width="120" height="62" rx="15" fill={fill} stroke="currentColor" strokeOpacity=".65"/>
        <rect x="270" y="39" width="100" height="83" rx="24" fill="#193a5c" stroke="currentColor" strokeWidth="2.5"/>
        <rect x="282" y="59" width="76" height="43" rx="12" fill="#081833" stroke="currentColor" strokeOpacity=".7"/>
        <circle cx="302" cy="80" r="7" fill="currentColor"/><circle cx="338" cy="80" r="7" fill="currentColor"/>
        <path d="M309 94q11 7 22 0M320 39V23" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round"/><circle cx="320" cy="18" r="6" fill="currentColor"/>
        <circle cx="320" cy="157" r="16" fill="#081833" stroke="currentColor" strokeWidth="2"/><path d={star(320,157,9)} fill="currentColor"/>
        <path d="M235 146l-31 20m201-20 31 20" stroke="currentColor" strokeWidth="8" strokeLinecap="round"/>
        <rect x="243" y="194" width="46" height="29" rx="13" fill="#07152e" stroke="currentColor" strokeWidth="2"/><rect x="351" y="194" width="46" height="29" rx="13" fill="#07152e" stroke="currentColor" strokeWidth="2"/>
        <path d="M259 209h14m94 0h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
      </g>}
    </svg>
  );
}
