import {T} from "@/components/Language";
import {Dial} from "./Spotlight";
import {date} from "@/lib/events";
function serverClock(){return Date.now();}
export function RegistrationDeadline({title,end,event=false}:{title:string;end?:string;event?:boolean}){
 return <div className="signalPanel membershipDeadlineBanner">
   <div className="membershipDeadlineCopy"><h2><T>{title}</T></h2>{end&&<p><T>{event?"Registration deadline":"Application deadline"}</T>: {date(end)}</p>}</div>
   {end&&Number.isFinite(Date.parse(end))&&<Dial target={Date.parse(end)} now={serverClock()} label={event?"Registration closes in":"Applications close in"} showClosed/>}
 </div>;
}
