import { CalendarDays, Globe2, UsersRound, BadgeCheck, Trophy, Flag } from "lucide-react";
import { T } from "./Language";
import type { SiteData } from "@/lib/server/cms";
import { clubStatistics } from "@/lib/club-stats";
import { communityStatistics } from "@/lib/community-stats";
export function CommunityStats({site}:{site:SiteData}) {
  if (site.offline) return null;
  const home = site.items.find(i=>i.kind==="home")?.data;
  const stats=clubStatistics(home?.clubStats);
  const community=communityStatistics(home?.communityStats);
  const cards=[
    {label:"Official establishment",value:community.founded===null?"":String(community.founded),detail:"Department of CSE, Presidency University",Icon:CalendarDays},
    {label:"Community followers",value:String(community.followers)+"+",detail:"Club-reported social community",Icon:Globe2},
    {label:"Committee members",value:String(stats.committee),detail:"Advisory Panel & Executive Members",Icon:UsersRound},
    {label:"Registered members",value:String(stats.members)+(stats.membersPlus?"+":""),detail:"Club membership roster",Icon:BadgeCheck},
    {label:"Global ranking",value:community.globalRank!==null && community.globalCompetition?"#"+community.globalRank:"",detail:community.globalCompetition,Icon:Trophy},
    {label:"National ranking",value:community.nationalRank!==null && community.nationalCompetition?"#"+community.nationalRank:"",detail:community.nationalCompetition,Icon:Flag},
  ].filter(c=>c.value);
  return <section className="communityStats" aria-labelledby="communityStatsTitle">
    <h2 id="communityStatsTitle"><T>Our community at a glance</T></h2>
    <dl className="communityStatsGrid">
      {cards.map(({label,value,detail,Icon})=><div key={label} className="communityStat">
        <Icon aria-hidden size={22}/><dt><T>{label}</T><span><T>{detail}</T></span></dt><dd>{value}</dd>
      </div>)}
    </dl>
  </section>;
}
