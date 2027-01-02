import { notFound } from "next/navigation";
import { configured } from "@/lib/server/security";
import { LanguageProvider, LanguageSwitch } from "@/components/Language";
import { adminBangla } from "@/lib/admin-bangla";
import { Workspace } from "@/components/admin/Workspace";
import { AdminPageNav, Sidebar } from "@/components/admin/Sidebar";
import { Logo } from "@/components/Interactive";
import { PreviewAdminDashboard } from "@/components/admin/Management";
import { PreviewMembershipRequests } from "@/components/admin/MembershipRequests";
import { connection } from "next/server";
import { environment, verifiedTarget } from "@/lib/server/db";
import type { Query } from "@/components/admin/Publishing";
import "./workspace.css";
import "./cms.css";
export const metadata = {
  title: "Event administration",
  robots: { index: false, follow: false },
};
function demoCampaignWindow() {
  const now=Date.now();
  return {start:new Date(now-60000).toISOString(),end:new Date(now+18*86400000).toISOString()};
}
export default async function AdminPreview({
  params,
  searchParams,
}: {
  searchParams: Promise<Query>;
  params: Promise<{ path?: string[] }>;
}) {
  const requested = (await params).path?.join("/") || "";
  await connection();
  const env = environment();
  const name = {
    production: "PRODUCTION — Live Website",
    preview: "PREVIEW — Test Environment",
    development: "LOCAL — Development",
    unknown: "UNVERIFIED",
  }[env];
  const target = await verifiedTarget().catch(() => null);
  const flag = (
    <div className={"envFlag " + env}>
      {name} ·{" "}
      {target
        ? "Verified database · " + target
        : "⚠ Database isolation unverified · CMS unavailable"}
    </div>
  );
  if (process.env.CMS_ENABLED === "1" || env === "preview") {
    if (!target || !configured())
      return (
        <>
          {flag}
          <main className="wrap inner">
            <h1>Workspace locked</h1>
            <p>
              Database isolation or sign-in configuration could not be verified.
              Changes are disabled.
            </p>
          </main>
        </>
      );
    return (
      <>
        {flag}
        <LanguageProvider custom={adminBangla}><Workspace path={requested} query={await searchParams} /></LanguageProvider>
      </>
    );
  }
  if (configured())
    return (
      <>
        {flag}
        <LanguageProvider custom={adminBangla}><Workspace path={requested} query={await searchParams} /></LanguageProvider>
      </>
    );
  if (process.env.NODE_ENV !== "development") notFound();
  if (requested === "home-campaign-preview") {
    const {HomeBody} = await import("@/components/HomeBody");
    const {SiteFrame} = await import("@/components/SiteFrame");
    const {published} = await import("@/lib/server/cms");
    const baseline=await published();
    const site={...baseline,items:[...baseline.items,{id:"demo-membership",kind:"campaign" as const,data:{title:"Membership Campaign - preview",slug:"demo-membership",...demoCampaignWindow(),summary:"Design preview only"}}]};
    return <>{flag}<div className="envFlag draftBar">LOCAL DESIGN PREVIEW - submissions disabled</div><SiteFrame site={site}><HomeBody site={site} preview/></SiteFrame></>;
  }
  if (requested === "membership-preview" || requested === "membership-success-preview" || requested === "membership-duplicate-preview") {
    const {PageBody} = await import("@/components/PageBody");
    const {SiteFrame} = await import("@/components/SiteFrame");
    const {published} = await import("@/lib/server/cms");
    const baseline=await published();
    const site={...baseline,items:[...baseline.items,{id:"demo-membership",kind:"campaign" as const,data:{title:"Membership Campaign - preview",slug:"demo-membership",...demoCampaignWindow(),summary:"Join the club to learn AI, build projects and collaborate with fellow students.",questions:"Why would you like to join PUAIC?\nWhich AI topics interest you?"}}]};
    return <>{flag}<div className="envFlag draftBar">LOCAL DESIGN PREVIEW - submissions disabled</div><SiteFrame site={site}><PageBody site={site} page="membership" preview previewSuccess={requested === "membership-success-preview"} previewDuplicate={requested === "membership-duplicate-preview"}/></SiteFrame></>;
  }
  if (requested === "foundation-editor-preview") {
    const {Editor}=await import("@/components/admin/Operations");
    const {foundationSessions}=await import("@/lib/foundation-sessions");
    const {standard}=await import("@/lib/registration");
    const event={title:"AI Club Foundation Sessions",description:"Five practical sessions on electronics, programming, machine learning and AI innovation.",slug:"foundation-sessions-2027",year:2027,category:"Workshop series",venue:"Presidency University · venue TBA",stage:"draft" as const,published:false,open:false,start:"2027-01-13T00:00:00Z",end:"2027-02-12T17:59:00Z",opens:"2026-12-31T18:00:00Z",deadline:"2027-01-12T17:59:00Z",capacity:150,booked:0,form:{version:0,fields:standard},options:{sessions:foundationSessions,seriesBundleFee:200,seriesPeriod:"Jan–Feb 2027 · dates TBA",seriesLearning:"Hands-on activities and Kahoot quizzes."}};
    return <>{flag}<LanguageProvider custom={adminBangla}><main className="operations"><div className="opTop"><Logo/><Sidebar role="owner"/><LanguageSwitch className="adminLanguage"/></div><div className="deskLayout"><div className="opBody"><AdminPageNav role="owner"/><p>LOCAL DESIGN PREVIEW — no live data or writes.</p><Editor initial={event} posters={[]} previewOnly/></div></div></main></LanguageProvider></>;
  }
  if (requested === "alumni-editor-preview" || requested === "alumni-framing-preview") {
    const {ContentEditor}=await import("@/components/admin/ContentEditor");
    const {LegacyAlumniImport}=await import("@/components/admin/LegacyAlumniImport");
    return <>{flag}<LanguageProvider custom={adminBangla}><main className="operations"><div className="opTop"><Logo/><Sidebar role="owner"/><LanguageSwitch className="adminLanguage"/></div><div className="deskLayout"><div className="opBody"><AdminPageNav role="owner"/><p>LOCAL DESIGN PREVIEW · changes disabled</p>{requested==="alumni-framing-preview"&&<LegacyAlumniImport preview/>}<ContentEditor kind="alumni" people={[]} assets={[]} events={[]} history={[]} previewOnly initial={requested==="alumni-framing-preview"?{title:"Sample President",slug:"sample-president",category:"president",image:"/alumni/shihab-sarar.webp",alt:"Sample president",alumniOrder:1,featured:true}:undefined} /></div></div></main></LanguageProvider></>;
  }
  if (requested === "alumni-import-preview") {
    const {PageBody}=await import("@/components/PageBody");
    const {SiteFrame}=await import("@/components/SiteFrame");
    const {published}=await import("@/lib/server/cms");
    const {legacyAlumni}=await import("@/lib/alumni-legacy");
    const baseline=await published();
    const site={...baseline,items:[...baseline.items,...legacyAlumni]};
    return <>{flag}<div className="envFlag draftBar">LOCAL PREVIEW · verified legacy committee profiles</div><SiteFrame site={site}><PageBody page="alumni" site={site} preview /></SiteFrame></>;
  }
  if (requested === "alumni-preview") {
    const {PageBody} = await import("@/components/PageBody");
    const {SiteFrame} = await import("@/components/SiteFrame");
    const {published} = await import("@/lib/server/cms");
    const {alumniRoles} = await import("@/lib/alumni");
    const baseline=await published();
    const samples=alumniRoles.flatMap(([key],i)=>Array.from({length:i===3?3:i===8?5:1},(_,n)=>({id:"demo-"+key+"-"+n,kind:"alumni" as const,data:{title:"Sample "+(n+1),slug:"demo-"+key+"-"+n,category:key,highlight:i>2?"2023":undefined,alumniOrder:n}})));
    const site={...baseline,items:[...baseline.items,...samples]};
    return <>{flag}<div className="envFlag draftBar">LOCAL DESIGN PREVIEW · sample profiles only</div><SiteFrame site={site}><PageBody page="alumni" site={site} preview/></SiteFrame></>;
  }
  if (requested === "membership-requests-preview") return <>{flag}<LanguageProvider custom={adminBangla}><main className="operations"><div className="opTop"><Logo/><Sidebar role="owner"/><LanguageSwitch className="adminLanguage"/></div><div className="deskLayout"><div className="opBody"><AdminPageNav role="owner" membershipPending={5}/><PreviewMembershipRequests/></div></div></main></LanguageProvider></>;
  if (requested === "simple-preview") return <>{flag}<LanguageProvider custom={adminBangla}><main className="operations"><div className="opTop"><Logo/><Sidebar role="owner"/><LanguageSwitch className="adminLanguage"/></div><div className="deskLayout"><div className="opBody"><AdminPageNav role="owner"/><p>LOCAL DESIGN PREVIEW - no live data or write access.</p><PreviewAdminDashboard /></div></div></main></LanguageProvider></>;
  const path = requested || "dashboard";
  if (
    !/^(login|dashboard|events(\/new|\/demo-workshop\/(edit|form|registrations))?|members|projects|news|gallery|settings)$/.test(
      path,
    )
  )
    notFound();
  const { Studio } = await import("@/components/admin/Studio");
  return (
    <>
      {flag}
      <Studio path={path} key={path} />
    </>
  );
}
