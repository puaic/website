import type {ClubEvent} from "./events";
export function eventDashboard(events: ClubEvent[], now = Date.now()) {
  const local = new Date(now + 21600000);
  const months = Array.from({length:6}, (_,i) => {
    const d = new Date(Date.UTC(local.getUTCFullYear(),local.getUTCMonth()-5+i,1));
    return {key:d.toISOString().slice(0,7),label:new Intl.DateTimeFormat("en",{month:"short",timeZone:"UTC"}).format(d),count:0};
  });
  const completed = [...new Map(events.map(e=>[e.slug,e])).values()].filter(e=>e.published && !e.options?.removed && !e.cancelled && !["cancelled","postponed"].includes(e.options?.state || "") && e.category.toLowerCase()!=="announcement" && (!e.start || Date.parse(e.start)<=now) && (e.options?.completed || e.archived || (e.end && Date.parse(e.end)<=now) || (!e.end && e.start && Date.parse(e.start)<=now)));
  for(const event of completed){
    if(!event.start || !Number.isFinite(Date.parse(event.start))) continue;
    const key=new Date(Date.parse(event.start)+21600000).toISOString().slice(0,7);
    const month=months.find(m=>m.key===key); if(month) month.count++;
  }
  return {total:completed.length,thisMonth:months[5].count,months};
}
