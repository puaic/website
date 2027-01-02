import {notFound} from "next/navigation";
import {Registration} from "@/components/Registration";
import {RegistrationDeadline} from "@/components/RegistrationDeadline";
import {foundationSessions} from "@/lib/foundation-sessions";
import {seriesFields} from "@/lib/event-series";
import {standard,consent} from "@/lib/registration";
export const metadata={title:"Foundation registration preview",robots:{index:false,follow:false}};
export default function Page(){
 if(process.env.NODE_ENV!=="development")notFound();
 const series={sessions:foundationSessions,bundle:200};
 const fields=[...standard.map(f=>f.id==="student"?{...f,required:true}:f),...seriesFields({sessions:foundationSessions,seriesBundleFee:200}),consent];
 return <div className="wrap inner formPage"><h1>AI Club Foundation Sessions</h1><p>Local preview only, no personal data or payment is collected.</p><Registration fields={fields} series={series} deadlineBanner={<RegistrationDeadline title="AI Club Foundation Sessions" end="2027-01-12T17:59:00Z" event/>}/></div>
}
