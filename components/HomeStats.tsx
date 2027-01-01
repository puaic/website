"use client";
import { useEffect, useRef, useState } from "react";
import { UsersRound, BadgeCheck, CalendarDays } from "lucide-react";
import { T, useLanguage } from "./Language";
import type { ClubStatistics } from "@/lib/club-stats";

export function HomeStats({stats}:{stats:ClubStatistics}) {
  const ref=useRef<HTMLElement>(null);
  const [progress,set]=useState(1);
  const {lang}=useLanguage();
  const format = new Intl.NumberFormat(lang==="bn" ? "bn-BD" : "en-US");
  useEffect(()=>{
    const target=ref.current;
    if (!target || !stats.enabled || typeof IntersectionObserver==="undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame=0;
    const observer=new IntersectionObserver(entries=>{
      if (!entries.some(e=>e.isIntersecting)) return;
      observer.disconnect();
      const start=performance.now();
      set(0);
      const tick=(now:number)=>{
        const t=Math.min(1,(now-start)/1150);
        set(1-Math.pow(1-t,3));
        if (t<1) frame=requestAnimationFrame(tick);
      };
      frame=requestAnimationFrame(tick);
    },{threshold:.2});
    observer.observe(target);
    return ()=>{ observer.disconnect(); cancelAnimationFrame(frame); };
  },[stats.enabled]);
  if (!stats.enabled) return null;
  const values=[
    {label:"Committee members", detail:"Advisory Panel & Executive Members", value:stats.committee, plus:false, Icon:UsersRound},
    {label:"Registered members", detail:"Club membership roster", value:stats.members, plus:stats.membersPlus, Icon:BadgeCheck},
    {label:"Events held", detail:"Workshops, competitions & activities", value:stats.events, plus:stats.eventsPlus, Icon:CalendarDays},
  ];
  return <section className="clubStats" ref={ref} aria-labelledby="clubStatsTitle">
    <div className="clubStatsHead">
      <h2 id="clubStatsTitle"><T>Club at a glance</T></h2>
      <p><T>Club-reported totals, including historical activities and members.</T></p>
    </div>
    <dl className="clubStatsGrid">
      {values.map(({label,detail,value,plus,Icon})=><div key={label} className="clubStat">
        <Icon className="clubStatIcon" aria-hidden size={26}/>
        <dt><T>{label}</T><span className="clubStatDetail"><T>{detail}</T></span></dt>
        <dd>
          <span aria-hidden="true" data-stat-target={value} className="clubStatNumber">{format.format(Math.round(value*progress))}{plus?"+":""}</span>
          <span className="clubStatsAccessible">{format.format(value)}{plus?"+":""}</span>
        </dd>
      </div>)}
    </dl>
  </section>;
}
