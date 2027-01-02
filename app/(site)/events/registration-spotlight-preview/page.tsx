import {notFound} from "next/navigation";
import {RegistrationSpotlights,SpotlightProvider} from "@/components/Spotlight";
import {defaults} from "@/lib/spotlight";
export const metadata={title:"Registration cards | Design preview",robots:{index:false,follow:false}};
function nowForPreview(){return Date.now()}
export default async function Page({searchParams}:{searchParams:Promise<{applied?:string}>}){
 if(process.env.NODE_ENV!=="development")notFound();
 const now=nowForPreview(),at=(d:number)=>new Date(now+d*86400000).toISOString();
 return <div className="wrap inner"><h1>Registration cards preview</h1><p>Local design preview. No submissions are enabled.</p><SpotlightProvider preview previewApplied={(await searchParams).applied==="1"} initial={{now,settings:defaults,events:[{slug:"foundation-preview",title:"AI Club 2027: Foundation Sessions",category:"Workshop Series",description:"Five hands-on sessions.",venue:"Presidency University",fee:"BDT 50 per session · BDT 200 full series",start:at(11),end:at(41),opens:at(-1),deadline:at(10.23),status:"Registration open",left:150,total:150,percent:0,limited:false,options:{seriesPeriod:"January–February 2027 · session dates to be announced"}}],campaigns:[{title:"Membership Campaign Spring 2027",slug:"demo-campaign",start:at(-1),end:at(18)}]}}><RegistrationSpotlights/></SpotlightProvider></div>;
}
