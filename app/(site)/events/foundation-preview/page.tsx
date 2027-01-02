import {notFound} from "next/navigation";
import {EventSeries} from "@/components/EventSeries";
import {foundationSessions as sessions} from "@/lib/foundation-sessions";
import PreviewSelection from "./PreviewSelection";
export const metadata={title:"Foundation Sessions 2027 | Preview",robots:{index:false,follow:false}};
export default function Page(){
 if(process.env.NODE_ENV!=="development")notFound();
 return <EventSeries preview e={{slug:"foundation-preview",title:"AI Club Foundation Sessions",category:"Spring 2027 · PUAIC",description:"Five practical sessions on electronics, programming, machine learning and AI innovation.",year:2027,published:true,open:true,start:"2027-01-13T00:00:00Z",end:"2027-02-12T17:59:00Z",opens:"2026-12-31T18:00:00Z",deadline:"2027-01-12T17:59:00Z",capacity:150,booked:0,venue:"Presidency University AI Club · Curriculum prepared by Robonauts",options:{sessions,seriesPeriod:"Jan–Feb 2027 · session dates TBA",seriesBundleFee:200,seriesLearning:"Every session includes an instructor-led explanation, hands-on activity and a 10-question Kahoot quiz. Students build practical skills and finish with a team idea pitch."}}} previewPicker={<PreviewSelection sessions={sessions}/>}/>
}
