import type { EventSessionTheme } from "@/lib/events";
export const sessionThemes = ["electronics","programming","learning","models","innovation","general"] as const;
export const themeLabels: Record<EventSessionTheme,string> = {electronics:"Electronics",programming:"Programming",learning:"Machine learning",models:"AI models",innovation:"Innovation",general:"General"};
export const themeColors: Record<EventSessionTheme,string> = {electronics:"#155b63",programming:"#183e78",learning:"#493b82",models:"#99551c",innovation:"#295e48",general:"#294861"};
export function SessionArt({theme}:{theme:EventSessionTheme}){
 const ink="#dceeff", glow="#a3e9eb", dark="#10294a";
 return <svg data-motion={theme} viewBox="0 0 240 155" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg">
 <g opacity=".24" stroke={ink} strokeWidth=".6">{Array.from({length:7},(_,i)=><path key={i} d={"M"+(16+i*36)+" 11v132 M12 "+(15+i*20)+"h216"}/>)}</g>
 {theme==="electronics"?<g transform="translate(12 12)">
 <rect x="22" y="12" width="115" height="103" rx="12" fill="#188675" stroke="#83e2b3" strokeWidth="1.5"/>
 <rect x="50" y="44" width="46" height="36" rx="5" fill={dark} stroke="#cde8d3"/><rect x="58" y="51" width="30" height="22" rx="3" fill="#344761"/>
 {Array.from({length:7},(_,i)=><g key={i} stroke="#eee8a8" strokeWidth="2"><path d={"M"+(35+i*12)+" 20v10 M"+(35+i*12)+" 96v10"}/></g>)}
 <path d="M39 34v21h11m-9 41V70h9m46-14h22V31m-22 37h23v27" stroke={glow} strokeWidth="2"/>
 <rect x="7" y="43" width="23" height="38" rx="4" fill="#d7e9ef" stroke="#ecfbff"/>
 <circle cx="119" cy="45" r="5" fill="#ffe493"/><circle data-pulse="true" cx="119" cy="63" r="5" fill="#91ffa5"/>
 <path data-flow="true" d="M137 40h38v40 M137 94h56V80" stroke="#f0bf69" strokeWidth="2.5"/>
 <rect x="162" y="68" width="42" height="27" rx="5" fill="#d9e6e8" stroke="#fff"/>
 <circle cx="183" cy="81" r="7" fill="#b2ceda" stroke={dark} strokeWidth="2"/><path d="M183 81l18-12" stroke={dark} strokeWidth="3"/>
 <text x="80" y="128" fill="#daffec" textAnchor="middle" fontSize="10" fontWeight="600">EMBEDDED SYSTEM</text>
 </g>:theme==="programming"?<g>
 <rect x="25" y="18" width="154" height="107" rx="9" fill="#122a51" stroke="#b6d8ff" strokeWidth="1.6"/><path d="M25 37h154" stroke="#6b9ad0"/>
 <circle cx="37" cy="28" r="3" fill="#f2a0a3"/><circle cx="48" cy="28" r="3" fill="#f2ce89"/><circle cx="59" cy="28" r="3" fill="#8de3bf"/>
 <path d="M40 53h23m5 0h62M48 66h33m8 0h57M48 79h22m6 0h37M40 93h43" strokeWidth="4" strokeLinecap="round" stroke="#83c5ff"/>
 <path d="M65 53h7m9 26h18M95 66h24M86 93h25" stroke="#e6ba87" strokeWidth="4" strokeLinecap="round"/>
 <rect x="121" y="75" width="94" height="64" rx="7" fill="#d4ecff" stroke="#edf8ff"/><rect x="129" y="83" width="78" height="48" rx="4" fill="#1b3659"/>
 <path d="M142 120l17-24 13 13 10-17 17 28z" stroke="#77deef" strokeWidth="1.5"/><circle cx="192" cy="93" r="6" stroke="#ffd49b" strokeWidth="1.4"/><path d="M136 88h10m-10 0v8m65-8h-9m9 0v8" stroke="white"/><path data-scan="true" d="M132 88h71" stroke="#90f0ff" strokeWidth="1.5" opacity=".85"/>
 </g>:theme==="learning"?<g>
 <rect x="19" y="17" width="202" height="122" rx="9" fill="#f2ecff" stroke="#eadbff"/>
 <path d="M36 115V39m0 76h166" stroke="#685b90" strokeWidth="1.5"/>
 <path d="M40 101l95-62" stroke="#8158c4" strokeWidth="3"/>
 {[[46,98],[61,89],[66,102],[82,71],[89,78],[106,61],[114,64],[128,46],[140,52]].map(([x,y],i)=><circle key={i} data-point="true" style={{animationDelay:(i*.22)+"s"}} cx={x} cy={y} r="4" fill="#4663a5" stroke="white"/>)}
 <path d="M174 43v17m0 0l-24 16m24-16l24 16m-48 0v15m0-5l-13 15m13-15l12 15m36-25v20" stroke="#8972b6" strokeWidth="1.8"/>
 {[ [174,43],[150,76],[198,76],[137,102],[162,102],[198,102]].map(([x,y],i)=><rect key={i} x={x-5} y={y-5} width="10" height="10" rx="2" fill={i<3?"#b099df":"#63a6a1"}/>)}
 <text x="72" y="130" fontSize="9" fill="#4d3d78" fontWeight="600">REGRESSION</text><text x="156" y="130" fontSize="9" fill="#4d3d78" fontWeight="600">FOREST</text>
 </g>:theme==="models"?<g>
 <rect x="8" y="22" width="224" height="114" rx="12" fill="#482d22" stroke="#f4cf97"/>
 <path data-flow="true" d="M36 65h33m-33 27h33m50-14h26m0 0l20-36m-20 36l20 0m-20 0l20 36" stroke="#f8ca79" strokeWidth="2"/>
 <rect x="19" y="55" width="22" height="20" rx="5" fill="#f3deb3"/><rect x="19" y="82" width="22" height="20" rx="5" fill="#f3deb3"/>
 <rect x="69" y="46" width="49" height="66" rx="8" fill="#dc8d41" stroke="#ffe2a9"/><text x="93" y="69" fill="#fff" textAnchor="middle" fontSize="11" fontWeight="700">MODEL</text><text x="93" y="84" fill="#fff" textAnchor="middle" fontSize="11" fontWeight="700">CHOICE</text><path d="M83 96h20" stroke="#fff"/>
 {["ML","CNN","LLM"].map((v,i)=><g key={v}><rect x="165" y={29+i*36} width="53" height="27" rx="6" fill={["#a4d8c1","#bbbded","#efc477"][i]}/><text x="191.5" y={46+i*36} textAnchor="middle" fontSize="11" fontWeight="700" fill="#25314b">{v}</text></g>)}
 </g>:theme==="innovation"?<g>
 <rect x="24" y="26" width="192" height="108" rx="13" fill="#173f32" stroke="#86c9a8"/>
 <path d="M108 91c0-9-16-14-16-31a28 28 0 0 1 56 0c0 17-16 22-16 31" fill="#f1d58a" stroke="#ffedb5" strokeWidth="2"/><path d="M109 92h22m-20 7h18m-15 6h12" stroke="#d7ebdc" strokeWidth="3" strokeLinecap="round"/>
 <path data-pulse="true" d="M120 13v12M77 29l10 10m76-10l-10 10M75 62H61m104 0h14" stroke="#efdb89" strokeWidth="2.5" strokeLinecap="round"/>
 <path d="M86 83H45v22m104-22h46v22" stroke="#a5dcc2" strokeWidth="1.6"/>
 <rect x="30" y="104" width="51" height="20" rx="5" fill="#c1ecce"/><rect x="165" y="104" width="51" height="20" rx="5" fill="#c1ecce"/>
 <text x="55" y="117" fill="#214d38" fontSize="9" textAnchor="middle" fontWeight="700">PROBLEM</text><text x="190" y="117" fill="#214d38" fontSize="9" textAnchor="middle" fontWeight="700">SOLUTION</text>
 </g>:<g fill="#a6dbe1" stroke="#e2f5ff" strokeWidth="1.5"><rect x="40" y="30" width="160" height="95" rx="10" fill={dark}/><path d="M61 51h118M61 69h76M61 87h94M61 105h53" strokeWidth="5" strokeLinecap="round"/></g>}
 </svg>
}
