import { T } from "./Language";
import { Dial } from "./Spotlight";
import { Media } from "./Interactive";
import { Share } from "./EventTools";
import { Blocks } from "./Editorial";
import type { Content } from "@/lib/cms";
import type { ClubEvent } from "@/lib/events";
import {availability,date,remaining} from "@/lib/events";
import {sessionLeft} from "@/lib/event-series";
import { CalendarDays, Clock3, Users, ArrowLeft } from "lucide-react";
import Link from "./FeedbackLink";
import { SessionArt,themeColors } from "./SessionArt";
import s from "./eventseries.module.css";
function now(){return Date.now()}
export function EventSeries({e,feature,preview=false,previewPicker}:{e:ClubEvent;feature?:Content;preview?:boolean;previewPicker?:React.ReactNode}){
 const sessions=e.options!.sessions!, totalMinutes=sessions.reduce((sum,item)=>sum+item.minutes,0), status=availability(e), allFee=sessions.reduce((sum,item)=>sum+item.fee,0), bundle=e.options?.seriesBundleFee, left=remaining(e), sameFee=sessions.every(item=>item.fee===sessions[0].fee);
 const deadline=e.deadline&&Date.parse(e.deadline);
 const sameCapacity=sessions.every(item=>item.capacity===sessions[0].capacity);
 return <div className={"wrap inner "+s.page}>
 <Link href="/events" className={s.back}><ArrowLeft size={17}/> <T>All events</T></Link>
 {preview&&<div className={s.note}>DESIGN PREVIEW · Registration submission is not connected yet</div>}
 <section className={s.hero}><div className={s.heroCopy}><span className={s.eyebrow}><T>{e.category}</T></span><h1><T>{e.title}</T></h1><p><T>{e.description}</T></p>
 <div className={s.facts}><span><CalendarDays size={19}/><T>{e.options?.seriesPeriod||date(e.start,e.year)}</T></span><span><Clock3 size={19}/> {sessions.length} <T>sessions</T> · {totalMinutes/60} <T>hours</T></span>{left!==undefined&&<span><Users size={19}/> {sameCapacity?sessions[0].capacity:left} <T>{sameCapacity?"seats per session":"session seats remaining"}</T></span>}</div>
 {e.venue&&<p className={s.credit}><T>{e.venue}</T></p>}
 {e.options?.poster&&<Media src={e.options.poster} alt={e.options.alt||e.title}/>}
 </div><aside className={s.reg}><span className={s.small}><T>{status}</T></span><h2><T>Choose your sessions</T></h2>{e.deadline&&<p><T>Registration deadline</T>: {date(e.deadline)}</p>}
 {deadline&&status==="Registration open"?<Dial now={now()} target={deadline} label="Registration closes in" showClosed/>:null}
 <div className={s.prices}><div><span><T>Individual session</T></span><strong>{sameFee?"BDT "+sessions[0].fee:"From BDT "+Math.min(...sessions.map(v=>v.fee))}</strong></div>{bundle!==undefined&&<div><span><T>Full series</T></span><strong>BDT {bundle}</strong>{allFee>bundle&&<small>Save BDT {allFee-bundle}</small>}</div>}</div>
 {previewPicker?<a className={s.cta} href="#register-preview">Choose your sessions</a>:!preview&&status==="Registration open"?<Link className={s.cta} href={"/events/"+e.slug+"/register"}><T>Register for the series</T></Link>:<button disabled className={s.cta}><T>{preview?"Registration preview":status}</T></button>}
 <small><T>Choose individual sessions or the full series.</T></small>{e.options?.eligibility&&<p><T>{e.options.eligibility}</T></p>}</aside></section>
 <section className={s.program}><div className={s.heading}><h2><T>Programme schedule</T></h2><p><T>{e.options?.seriesPeriod||"Session details"}</T></p></div>
 {sessions.map((item,i)=><article key={item.id} className={s.row}><div className={s.art} style={{backgroundColor:themeColors[item.theme]}}><span className={s.number}>{String(i+1).padStart(2,"0")}</span><div className={s.artGrid}/>{item.image?<Media src={item.image} alt={item.alt||item.title}/>:<SessionArt theme={item.theme}/>}<span className={s.artLabel}>{item.tools}</span></div><div className={s.content}><div className={s.meta}>SESSION {i+1} · {item.minutes%60===0?item.minutes/60+" HOURS":item.minutes+" MIN"} · {item.date?item.date:"DATE TBA"}</div><div className={s.sessionTitle}><h3><T>{item.title}</T></h3><div className={s.sessionPrice}><span><Users size={13}/> {sessionLeft(item,e.sessionBooked)} seats available</span><strong>BDT {item.fee}</strong></div></div><p><T>{item.summary}</T></p>{item.practice&&<div className={s.practice}><strong><T>Hands-on</T></strong><span><T>{item.practice}</T></span></div>}</div></article>)}
 {e.options?.seriesLearning&&<div className={s.finish}><h3><T>How you will learn</T></h3><p><T>{e.options.seriesLearning}</T></p></div>}
 {feature&&<section><h2><T>{feature.title}</T></h2><p><T>{feature.summary}</T></p><Blocks data={feature}/></section>}
 {!preview&&<Share/>}
 </section>{previewPicker}</div>
}
