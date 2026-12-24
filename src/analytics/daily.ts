import type {ModuleId,SessionRecord} from '../types';
import {ROTATION,SLOT_MS} from '../engines/scheduler';
export const dayKey=(d:Date)=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
/** A session counts for the local day it started on. */
const keyOf=(s:SessionRecord)=>dayKey(new Date(s.startedAt));
const tasksOf=(s:SessionRecord)=>(s.results??[]).filter(r=>r.validTrials>0).map(r=>r.moduleId);
export interface Briefing{name:string;text:string;mode:'daily'|'custom';slots:ModuleId[];slotMs:number}
const THEMES:[string,string,ModuleId[]|null][]=[
 ['Precision','Favour careful, accurate responses.',['stroop','gonogo']],
 ['Depth','Take time with multi-step reasoning.',['logic','raven']],
 ['Velocity','Respond briskly while staying accurate.',['gonogo','stroop']],
 ['Flexibility','Practise switching rules and viewpoints.',['stroop','rotation']],
 ['Endurance','The full rotation, one steady pace.',null],
 ['Exploration','Revisit the tasks you have practised least recently.',[]]];
export function briefing(now:Date,sessions:SessionRecord[]):Briefing{
 const n=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/864e5);
 const [name,text,pick]=THEMES[n%THEMES.length]!;
 if(!pick)return{name,text,mode:'daily',slots:ROTATION,slotMs:SLOT_MS};
 // Today's sessions are ignored, so the choice stays fixed all day.
 const last=(m:ModuleId)=>Math.max(0,...sessions.filter(s=>keyOf(s)!==dayKey(now)&&tasksOf(s).includes(m)).map(s=>Date.parse(s.startedAt)));
 const slots=pick.length?pick:[...ROTATION].sort((a,b)=>last(a)-last(b)).slice(0,2);
 return{name,text,mode:'custom',slots,slotMs:300_000};}
export type DayState='done'|'partial'|'none';
export function activity(now:Date,sessions:SessionRecord[],days=35){
 return Array.from({length:days},(_,i)=>{const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(days-1-i)),k=dayKey(date);
  const on=sessions.filter(s=>keyOf(s)===k&&s.activeMs>0);
  return{date,state:(on.some(s=>s.completed)?'done':on.length?'partial':'none') as DayState};});}
export function totals(sessions:SessionRecord[]){
 const real=sessions.filter(s=>s.activeMs>0);
 return{days:new Set(real.map(keyOf)).size,ms:real.reduce((a,s)=>a+s.activeMs,0),completed:real.filter(s=>s.completed).length,tasks:new Set(real.flatMap(tasksOf)).size};}
/** Extension point for later insights: add lines here. */
export function completionLines(s:SessionRecord):string[]{
 const r=(s.results??[]).filter(x=>x.validTrials>0);
 const up=r.reduce((a,x)=>a+x.levelChanges.filter(c=>c.to>c.from).length,0);
 return[s.completed?'Session completed.':'Session ended early; your progress is recorded.',
  `Tasks covered: ${r.length} of ${new Set(s.slots).size}.`,
  ...(up?[`Difficulty stepped up ${up} time${up>1?'s':''}.`]:[])];}
