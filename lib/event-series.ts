import type { EventSession, EventOptions, Field } from "./events";
export const SESSION_FIELD = "series_sessions";
export const FEE_FIELD = "series_total";
export function sessionOption(session:EventSession){return session.id+"|"+session.title}
export function optionId(option:string){return option.split("|",1)[0]}
export function optionTitle(option:string){return option.slice(option.indexOf("|")+1)}
export function seriesFee(sessions:EventSession[], chosen:string[], bundle?:number){
 const selected = new Set(chosen.map(optionId));
 const total=sessions.filter(s=>selected.has(s.id)).reduce((sum,s)=>sum+s.fee,0);
 return bundle!==undefined && selected.size===sessions.length && sessions.every(s=>selected.has(s.id)) ? bundle : total;
}
export function seriesCapacity(sessions:EventSession[]){return sessions.reduce((sum,s)=>sum+s.capacity,0)}
export function sessionLeft(session:EventSession,booked:Record<string,number>={}){return Math.max(0,session.capacity-(booked[session.id]||0))}
export function seriesLeft(sessions:EventSession[],booked:Record<string,number>={}){return sessions.reduce((sum,s)=>sum+sessionLeft(s,booked),0)}
export function seriesFields(options?:EventOptions):Field[]{
 if(!options?.sessions?.length)return [];
 return [{id:SESSION_FIELD,label:"Select your sessions",kind:"checkboxes",required:true,options:options.sessions.map(sessionOption)},
 {id:FEE_FIELD,label:"Total fee (BDT)",kind:"text"}];
}
export function countSelections(rows:string[][]){
 const counts:Record<string,number>={};
 for(const values of rows)for(const id of new Set(values.map(optionId)))counts[id]=(counts[id]||0)+1;
 return counts;
}
