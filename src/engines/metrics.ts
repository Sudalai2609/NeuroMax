import type {ModuleId,TrialRecord} from '../types';import {median} from './timing';
type Out=Record<string,number|null>;
const mean=(a:number[])=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const sd=(a:number[])=>{if(a.length<2)return null;const m=mean(a)!;return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1));};
const rtOf=(ts:TrialRecord[])=>ts.filter(t=>t.valid&&t.rtMs!==null).map(t=>t.rtMs as number);
const st=(t:TrialRecord)=>(t.stimulus??{}) as Record<string,unknown>;
const cnt=(ts:TrialRecord[],e:string)=>ts.filter(t=>t.error===e).length;
const ratio=(a:number,b:number)=>b?a/b:null;
export const MIN_N=5; // minimum observations per condition before a comparison is reported
/** Module-level measurements computed from trial records. Invalid trials never contribute to RT or accuracy; they are only counted. */
export function moduleMetrics(id:ModuleId,ts:TrialRecord[]):Out{
 const v=ts.filter(t=>t.valid),r=rtOf(v);
 const out:Out={rtMean:mean(r),rtSd:sd(r),omissions:cnt(ts,'omission'),commissions:cnt(ts,'commission'),wrongs:cnt(ts,'wrong'),anticipatory:cnt(ts,'anticipatory'),interrupted:cnt(ts,'interrupted')};
 if(id==='gonogo'){const go=v.filter(t=>st(t).kind==='go'),ng=v.filter(t=>st(t).kind==='nogo'),goRt=rtOf(go.filter(t=>t.error==='none'));
  Object.assign(out,{medianGoRt:median(goRt),lapses:goRt.filter(x=>x>500).length,falseStarts:out.anticipatory,commissionRate:ratio(cnt(ng,'commission'),ng.length),omissionRate:ratio(cnt(go,'omission'),go.length)});}
 if(id==='stroop'){const acc=(c:string)=>{const x=v.filter(t=>st(t).cond===c&&t.isCorrect!==null);return ratio(x.filter(t=>t.isCorrect).length,x.length);};
  // switch cost compares matched (incongruent, correct) trials only
  const ok=v.filter(t=>t.isCorrect===true&&st(t).cond==='incongruent'),sw=rtOf(ok.filter(t=>st(t).switched===true)),rp=rtOf(ok.filter(t=>st(t).switched===false));
  const a=sw.length>=MIN_N?mean(sw):null,b=rp.length>=MIN_N?mean(rp):null;
  const cr=rtOf(v.filter(t=>t.isCorrect===true&&st(t).cond==='congruent')),ir=rtOf(ok),cm=cr.length>=MIN_N?mean(cr):null,im=ir.length>=MIN_N?mean(ir):null;
  Object.assign(out,{congruentRt:cm,incongruentRt:im,interference:cm!==null&&im!==null?im-cm:null,congruentAcc:acc('congruent'),incongruentAcc:acc('incongruent'),switchRt:a,repeatRt:b,switchCost:a!==null&&b!==null?a-b:null});}
 if(id==='nback'){const sc=v.filter(t=>t.isCorrect!==null&&t.correct!==null),hv=(x:unknown)=>x==='visual'||x==='both',ha=(x:unknown)=>x==='audio'||x==='both';
  Object.assign(out,{visualAcc:ratio(sc.filter(t=>t.response!==null&&hv(t.response)===hv(t.correct)).length,sc.length),audioAcc:ratio(sc.filter(t=>t.response!==null&&ha(t.response)===ha(t.correct)).length,sc.length)});}
 return out;}
