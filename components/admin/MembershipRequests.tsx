import { T } from "@/components/Language";
import Link from "@/components/FeedbackLink";
import type { Entry, Publication } from "@/lib/cms";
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
export function MembershipCampaignPanel({items,active,offline=false,preview=false,more=false,page=0}:{items:Entry[];active:Publication[];offline?:boolean;preview?:boolean;more?:boolean;page?:number}) {
  const live=new Map(active.map(i=>[i.id,i.data]));
  const displayed=[...items].sort((a,b)=>Number(live.has(b.id))-Number(live.has(a.id)));
  return <section className="membershipCampaignPanel" id="membership-campaigns" aria-label="Membership campaigns">
    <div className="campaignPanelHeading"><div><p className="campaignEyebrow"><T>Recruitment</T></p><h2><T>Membership campaigns</T></h2><p><T>Manage recruitment dates and application forms.</T></p></div>
      {preview?<button disabled><T>New campaign</T></button>:<Link className="btn" href="/admin/content/campaign/new"><T>New campaign</T></Link>}
    </div>
    {offline&&<p role="status"><T>Live campaign status is unavailable.</T></p>}
    {displayed.length===0&&<p><T>No campaigns yet.</T></p>}
    <div className="campaignRows">{displayed.map(i=>{
      const current=live.get(i.id),running=!!current&&!offline;
      return <article key={i.id} className={"campaignRecord"+(running?" campaignRunning":"")}>
        <div className="campaignRecordInfo"><span className="campaignStatus"><span aria-hidden="true"/><T>{running?"Active campaign":i.live?(offline?"Status unavailable":"Not currently open"):"Draft"}</T></span>
          <h3>{current?.title||i.data.title}</h3>
          {current?.end&&<p><T>Registration closes</T> · {new Date(current.end).toLocaleString("en-GB",{timeZone:"Asia/Dhaka",dateStyle:"medium",timeStyle:"short"})}</p>}
          {!!i.live&&i.live!==i.version&&<small><T>Unpublished changes</T></small>}
        </div>
        <div className="campaignActions">{preview?<button disabled><T>Edit</T></button>:<><Link className="btn" href={"/admin/content/campaign/"+i.id}><T>Edit</T></Link><Link href={"/admin/content/campaign/"+i.id+"?remove=1"}><T>Remove</T></Link></>}</div>
      </article>;
    })}</div>
    {!preview&&(page>0||more)&&<nav className="opButtons">{page>0&&<Link href={"?page="+(page-1)+"#membership-campaigns"}><T>Previous</T></Link>}{more&&<Link href={"?page="+(page+1)+"#membership-campaigns"}><T>Next</T></Link>}</nav>}
  </section>;
}
export function PreviewMembershipRequests() {
  const counts=membershipRequestCounts([{status:"new",n:3},{status:"read",n:2},{status:"approved",n:8},{status:"waitlisted",n:1},{status:"rejected",n:2},{status:"archived",n:1}]);
  const items:Entry[]=[{id:"demo-current",kind:"campaign",version:2,live:2,deleted:false,data:{title:"Spring recruitment · Sample",slug:"sample",end:"2027-01-20T10:00:00Z"}},{id:"demo-previous",kind:"campaign",version:2,live:2,deleted:false,data:{title:"Previous campaign · Sample",slug:"previous"}}];
  return <><h1>Membership</h1><p className="deskReview">LOCAL DESIGN PREVIEW - sample data only. No live data or write access.</p><MembershipCampaignPanel items={items} active={[items[0]]} preview/><MembershipRequestSummary counts={counts} preview/><section className="membershipApplicationsPanel"><h2>Membership applications</h2>
    {(["new","read","approved","waitlisted","rejected","archived"] as const).map((status,i)=><details key={status} className="opBox requestRow"><summary><span className="requestRowContent"><strong>Sample applicant {i+1}</strong><small>Sample membership campaign · 2 Jan 2027</small></span><RequestStatusBadge status={status}/></summary><p>Read-only sample application.</p></details>)}</section>
    <section className="membershipMemberPanel" id="member-start"><h2>Member records</h2><p>Manage approved member records, verification, CSV import and QR cards.</p><button disabled>Add member</button></section>
  </>;
}
