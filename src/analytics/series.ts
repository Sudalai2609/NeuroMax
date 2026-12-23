import {hashOf} from '../storage/config';
import {MAX} from '../engines/levels';
import type {ModuleId,ModuleResult,SessionRecord} from '../types';
export type Range='7d'|'30d'|'all';export type Group='training'|'assessment';
export interface Pt{label:string;[k:string]:number|string|null}
/** Minimum valid trials per module-session before its RT/accuracy values are plotted or averaged. Below this they appear as gaps, never as zeros. */
export const MIN_VALID:Record<ModuleId,number>={nback:20,stroop:20,gonogo:15,rotation:6,raven:4,logic:2};
export const enough=(r:ModuleResult)=>r.validTrials>=MIN_VALID[r.moduleId];
export const groupOf=(s:SessionRecord):Group=>s.mode==='assessment'?'assessment':'training';
const DAY=864e5,rd=(x:number|null)=>x===null?null:Math.round(x*10)/10;
const inRange=(s:SessionRecord,range:Range,now:number)=>range==='all'||Date.parse(s.startedAt)>=now-(range==='7d'?7:30)*DAY;
/** accuracy-like metrics are reported in percent; errorRate is errors per 100 valid trials. */
export function metricOf(r:ModuleResult,m:string):number|null{
 if(m==='medianRt')return r.medianRt;
 if(m==='accuracy')return r.accuracy===null?null:r.accuracy*100;
 if(m==='peak')return r.peakLevel;
 if(m==='errorRate'){const e=r.extra;return!e||!r.validTrials?null:((e.omissions??0)+(e.commissions??0)+(e.wrongs??0))/r.validTrials*100;}
 const v=r.extra?.[m]??null;return v!==null&&m.endsWith('Acc')?v*100:v;}
const fmt=(iso:string)=>{const d=new Date(iso),p=(n:number)=>String(n).padStart(2,'0');return `${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;};
export function series(sessions:SessionRecord[],mod:ModuleId,metrics:string[],range:Range,group:Group,now=Date.now()){
 const ss=sessions.filter(s=>groupOf(s)===group&&inRange(s,range,now)).sort((a,b)=>Date.parse(a.startedAt)-Date.parse(b.startedAt));
 const pts:Pt[]=[];let excluded=0,prev:string|null=null;
 for(const s of ss){const r=s.results.find(x=>x.moduleId===mod);if(!r||r.validTrials===0)continue;
  const ok=enough(r);if(!ok)excluded++;const h=hashOf(s,mod),p:Pt={label:fmt(s.startedAt),split:prev!==null&&h!==prev?1:0};prev=h;
  for(const m of metrics)p[m]=m==='peak'?r.peakLevel:ok?rd(metricOf(r,m)):null;pts.push(p);}
 return{pts,excluded,sessions:pts.length};}
export interface Cmp{cur:number|null;avg:number|null;n:number}
/** Current session vs the mean of the same module's sessions in the preceding 7 days (same mode group, current excluded). Average needs >=3 sessions. */
export function rollingCompare(sessions:SessionRecord[],cur:SessionRecord,mod:ModuleId,metric:string):Cmp{
 const t=Date.parse(cur.startedAt);
 const vals=sessions.filter(s=>s.id!==cur.id&&hashOf(s,mod)===hashOf(cur,mod)&&groupOf(s)===groupOf(cur)&&Date.parse(s.startedAt)<t&&Date.parse(s.startedAt)>=t-7*DAY)
  .map(s=>s.results.find(r=>r.moduleId===mod)).filter((r):r is ModuleResult=>!!r&&enough(r)).map(r=>metricOf(r,metric)).filter((x):x is number=>x!==null);
 const cr=cur.results.find(r=>r.moduleId===mod);
 return{cur:cr&&enough(cr)?metricOf(cr,metric):null,avg:vals.length>=3?vals.reduce((a,b)=>a+b,0)/vals.length:null,n:vals.length};}
export const LEVEL_MAX:Record<ModuleId,number>={...MAX};
/** Metric values (oldest to newest) from earlier sessions of one module that meet the minimum sample. */
export function history(sessions:SessionRecord[],mod:ModuleId,metric:string,o:{group?:Group;before?:string;exclude?:string;limit?:number}={}):number[]{
 const g=o.group??'training',b=o.before?Date.parse(o.before):Infinity;
 return sessions.filter(s=>groupOf(s)===g&&s.id!==o.exclude&&Date.parse(s.startedAt)<b).sort((a,c)=>Date.parse(a.startedAt)-Date.parse(c.startedAt))
  .map(s=>s.results.find(r=>r.moduleId===mod)).filter((r):r is ModuleResult=>!!r&&enough(r)).map(r=>metricOf(r,metric)).filter((x):x is number=>x!==null).slice(-(o.limit??20));}
/** Drops Stroop results from the other colour mode, so the two are never compared. Sessions themselves are kept. */
export const sameStroopMode=(ss:SessionRecord[],colourBlind:boolean):SessionRecord[]=>
 ss.map(s=>({...s,results:s.results.filter(r=>r.moduleId!=='stroop'||!!r.extra?.colourBlind===colourBlind)}));
