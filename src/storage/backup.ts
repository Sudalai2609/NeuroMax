import type {SessionRecord} from '../types';
const DAY=864e5,day=(t:number)=>new Date(t).toDateString();
export function streak(ss:SessionRecord[],now=Date.now()){const d=new Set(ss.filter(s=>s.completed).map(s=>day(Date.parse(s.startedAt))));let n=0;const x=new Date(now);while(d.has(x.toDateString())){n++;x.setDate(x.getDate()-1);}return n;}
/** Returns why a backup is worth making after `cur`, or null. Quiet for a day after any backup. */
export function backupReason(ss:SessionRecord[],cur:SessionRecord,last:number,now=Date.now()):string|null{
 if(now-last<DAY||cur.mode==='assessment')return null;
 const prior=ss.filter(s=>s.id!==cur.id);
 if(cur.results.some(r=>{const p=prior.flatMap(s=>s.results.filter(x=>x.moduleId===r.moduleId&&x.validTrials>0).map(x=>x.peakLevel));return r.validTrials>0&&p.length>0&&r.peakLevel>Math.max(...p);}))return 'New peak level reached.';
 const n=streak([...prior,cur],now),firstToday=!prior.some(s=>s.completed&&day(Date.parse(s.startedAt))===day(now));
 return cur.completed&&firstToday&&([3,7,14,30].includes(n)||n>0&&n%50===0)?`${n}-day streak.`:null;}
