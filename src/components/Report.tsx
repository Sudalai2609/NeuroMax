import type {SessionRecord} from '../types';import {ROTATION} from '../engines/scheduler';import {NAMES} from '../modules/registry';
import {enough} from '../analytics/series';import {msf,pct} from '../utilities/format';
/** Change counts as beyond noise only if it exceeds 2*sqrt(2)*SD of the earlier assessments (needs 3 or more). */
function verdict(v:number[]){const prev=v.slice(0,-1);if(prev.length<3)return 'too few assessments to judge noise';
 const m=prev.reduce((a,b)=>a+b,0)/prev.length,sd=Math.sqrt(prev.reduce((a,b)=>a+(b-m)**2,0)/(prev.length-1));
 return Math.abs(v[v.length-1]!-v[0]!)>2*Math.SQRT2*sd?'larger than your usual variation':'within your usual variation';}
export function Report({sessions}:{sessions:SessionRecord[]}){
 const a=sessions.filter(s=>s.mode==='assessment').sort((x,y)=>Date.parse(x.startedAt)-Date.parse(y.startedAt));
 return(<section className="max-w-xl mb-4 space-y-2"><h2 className="font-semibold">Assessment report</h2>
  {a.length<2?<p className="text-sm text-muted">Complete two assessments to compare them.</p>:ROTATION.map(m=>{
   const r=a.flatMap(s=>s.results.filter(x=>x.moduleId===m&&enough(x)));
   const acc=r.flatMap(x=>x.accuracy===null?[]:[x.accuracy]),rt=r.flatMap(x=>x.medianRt===null?[]:[x.medianRt]);
   return(<div key={m} className="card p-3 text-sm"><div className="font-medium">{NAMES[m]}</div>
    {acc.length<2?<div className="text-xs text-muted">Not enough data.</div>:<div className="num">Accuracy {pct(acc[0]!)} → {pct(acc[acc.length-1]!)}<div className="text-xs text-muted">{verdict(acc)}</div></div>}
    {rt.length>1&&<div className="num mt-1">Median RT {msf(rt[0]!)} → {msf(rt[rt.length-1]!)}<div className="text-xs text-muted">{verdict(rt)}</div></div>}</div>);})}
  <p className="text-xs text-muted">First versus latest assessment. Practice alone can raise scores.</p></section>);}
