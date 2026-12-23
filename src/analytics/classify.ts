import type {ModuleId,SessionRecord} from '../types';
import {enough,groupOf,metricOf,type Group} from './series';
export type TierKey='excellent'|'good'|'solid'|'developing'|'low';
export interface Tier{key:TierKey;label:string;blurb:string}
export const TIERS:Record<TierKey,Tier>={
 excellent:{key:'excellent',label:'Excellent',blurb:'Well above the 75–80% training target: the next level up is probably a better fit.'},
 good:{key:'good',label:'Good',blurb:'Comfortably above the training target.'},
 solid:{key:'solid',label:'On target',blurb:'In the training target zone: demanding but manageable.'},
 developing:{key:'developing',label:'Developing',blurb:'Below target: this level is challenging. The engine eases difficulty if errors continue.'},
 low:{key:'low',label:'Needs attention',blurb:'Well below target: check fatigue, distractions and input method before reading much into this.'}};
/** Accuracy lower bounds (inclusive) for Excellent / Good / On target / Developing; below the last = Needs attention.
 * Tiers describe accuracy AT the current adaptive level (the engine aims for ~75-80%), not absolute ability. Go/No-Go is easier by design, so its bands are higher. */
export const BANDS:Record<ModuleId,[number,number,number,number]>={nback:[.9,.8,.7,.55],stroop:[.9,.8,.7,.55],logic:[.9,.8,.7,.55],rotation:[.9,.8,.7,.55],raven:[.9,.8,.7,.55],gonogo:[.97,.93,.88,.8]};
export function tierOf(m:ModuleId,acc:number|null):Tier|null{
 if(acc===null)return null;const b=BANDS[m];
 return acc>=b[0]?TIERS.excellent:acc>=b[1]?TIERS.good:acc>=b[2]?TIERS.solid:acc>=b[3]?TIERS.developing:TIERS.low;}
export interface Base{state:'building'|'above'|'within'|'below';n:number;mean:number|null;sd:number|null}
/** Compares a value with your own earlier sessions. Needs >=5 of them; "above/below" means more than 1 SD better/worse than your mean (direction-aware). */
export function vsBaseline(hist:number[],cur:number|null,higherIsBetter:boolean,minN=5):Base{
 const n=hist.length;if(cur===null||n<minN)return{state:'building',n,mean:null,sd:null};
 const mean=hist.reduce((a,b)=>a+b,0)/n,sd=Math.sqrt(hist.reduce((a,b)=>a+(b-mean)**2,0)/(n-1)),eff=Math.max(sd,Math.abs(mean)*0.02,1e-9);
 const z=(higherIsBetter?cur-mean:mean-cur)/eff;return{state:z>=1?'above':z<=-1?'below':'within',n,mean,sd};}
/** Share of your earlier sessions this one beat (ties count half). Needs >=5. */
export function rankAmong(hist:number[],cur:number|null,higherIsBetter:boolean,minN=5):number|null{
 if(cur===null||hist.length<minN)return null;const w=hist.reduce((a,h)=>a+((higherIsBetter?cur>h:cur<h)?1:cur===h?0.5:0),0);return w/hist.length;}
export interface Records{sessions:number;bestAcc:number|null;fastestRt:number|null;peakLevel:number|null;firstAcc:number|null;mean7:number|null;mean30:number|null;meanAll:number|null}
export function records(sessions:SessionRecord[],mod:ModuleId,group:Group,now=Date.now()):Records{
 const rs=sessions.filter(s=>groupOf(s)===group).sort((a,b)=>Date.parse(a.startedAt)-Date.parse(b.startedAt))
  .flatMap(s=>{const r=s.results.find(x=>x.moduleId===mod);return r&&r.validTrials>0?[{t:Date.parse(s.startedAt),r}]:[];});
 const ok=rs.filter(x=>enough(x.r)),acc=(a:typeof ok)=>a.map(x=>metricOf(x.r,'accuracy')).filter((v):v is number=>v!==null);
 const mean=(a:number[])=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,rts=ok.map(x=>x.r.medianRt).filter((v):v is number=>v!==null);
 return{sessions:rs.length,bestAcc:acc(ok).length?Math.max(...acc(ok)):null,fastestRt:rts.length?Math.min(...rts):null,peakLevel:rs.length?Math.max(...rs.map(x=>x.r.peakLevel)):null,
  firstAcc:acc(ok)[0]??null,mean7:mean(acc(ok.filter(x=>x.t>=now-7*864e5))),mean30:mean(acc(ok.filter(x=>x.t>=now-30*864e5))),meanAll:mean(acc(ok))};}
/** Approximate orientation only. These tasks are custom, so there are no population norms for them; device and input method shift reaction times. */
export const REFERENCE:{title:string;text:string}[]=[
 {title:'Simple reaction time',text:'Healthy young adults typically respond to a simple visual stimulus in roughly 200–300 ms on dedicated hardware. Phone touchscreens and browsers add tens of milliseconds of latency, so compare yourself with your own history, not with these figures.'},
 {title:'Vigilance (PVT) conventions',text:'In the psychomotor vigilance literature a response slower than 500 ms is a lapse and one faster than 100 ms is a false start (Basner & Dinges, 2011). Lapses rise with sleep loss, which is why they are tracked here.'},
 {title:'Dual N-Back',text:'Most untrained adults find dual 2-back demanding; reaching N=4 or more typically takes weeks of practice, with large individual differences. Gains on the trained task do not by themselves show improved general intelligence.'},
 {title:'Stroop and switching',text:'Incongruent trials are reliably slower than congruent ones (the interference effect, often tens of milliseconds up to roughly 100 ms or more) and the first trial after a rule change is slower than a repeat (switch cost). Sizes depend heavily on task design.'},
 {title:'Mental rotation, matrices, logic grids',text:'Items here are procedurally generated, not published tests, so no norms apply. Use your accuracy at each level and your own trend.'}];
