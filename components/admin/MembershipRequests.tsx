import { T } from "@/components/Language";
import Link from "@/components/FeedbackLink";
import type { RequestCounts, RequestFilter, RequestStatus } from "@/lib/membership-requests";
import { membershipRequestCounts } from "@/lib/membership-requests";
import { ApprovedApplicationExport } from "./ApprovedApplicationExport";

const labels: Record<RequestStatus, string> = {new:"New",read:"Read",approved:"Approved",waitlisted:"Waitlisted",rejected:"Rejected",archived:"Archived"};
export function RequestStatusBadge({status}:{status:string}) {
  const key = Object.hasOwn(labels,status) ? status as RequestStatus : "archived";
  return <span className={"requestStatus request-"+key}><T>{Object.hasOwn(labels,status)?labels[key]:status}</T></span>;
}
export function MembershipRequestSummary({counts,filter="all",preview=false}:{counts:RequestCounts;filter?:RequestFilter;preview?:boolean}) {
  const cards = [
    {key:"all", label:"Total applications", count:counts.total, tone:"total"},
    {key:"pending", label:"Pending review", count:counts.pending, tone:"new"},
    {key:"approved", label:"Approved", count:counts.approved, tone:"approved"},
    {key:"waitlisted", label:"Waitlisted", count:counts.waitlisted, tone:"waitlisted"},
    {key:"rejected", label:"Rejected", count:counts.rejected, tone:"rejected"},
    {key:"archived", label:"Archived", count:counts.archived, tone:"archived"},
  ] as const;
  return <section className="membershipRequestSummary" aria-label="Membership request overview">
    <div className="requestSummaryHeading"><div><h2><T>Membership requests</T></h2><p><T>All campaigns · includes archived applications</T></p></div>
    {!preview && <a className="requestJump" href="#membership-applications"><T>View requests</T> ↓</a>}</div>
    <div className="requestSummaryGrid">{cards.map(c=>{
      const inner=<><span><T>{c.label}</T></span><strong>{c.count}</strong>{c.key==="pending"&&<small>{counts.new} <T>new</T> · {counts.read} <T>read</T></small>}</>;
      const className="requestMetric request-"+c.tone;
      return preview?<div className={className} key={c.key}>{inner}</div>:<Link className={className} aria-current={filter===c.key?"true":undefined} href={"?requestStatus="+c.key+"#membership-applications"} key={c.key}>{inner}</Link>;
    })}</div>
    <ApprovedApplicationExport preview={preview}/>
  </section>;
}
export function PreviewMembershipRequests() {
  const counts=membershipRequestCounts([{status:"new",n:3},{status:"read",n:2},{status:"approved",n:8},{status:"waitlisted",n:1},{status:"rejected",n:2},{status:"archived",n:1}]);
  return <><p className="deskReview">LOCAL DESIGN PREVIEW — sample counts only. No live data or write access.</p><MembershipRequestSummary counts={counts} preview/><h2>Membership applications</h2>
    {(["new","read","approved","waitlisted","rejected","archived"] as const).map((status,i)=><details key={status} className="opBox requestRow"><summary><span className="requestRowContent"><strong>Sample applicant {i+1}</strong><small>Sample membership campaign · 2 Jan 2027</small></span><RequestStatusBadge status={status}/></summary><p>Read-only sample application.</p></details>)}
  </>;
}
