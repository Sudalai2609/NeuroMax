import {useEffect,useState} from 'react';import type {SessionRecord,TrialRecord} from '../types';
import {allTrials} from '../storage/db';import {ROTATION} from '../engines/scheduler';import {NAMES} from '../modules/registry';
import {enough,history} from '../analytics/series';import {median} from '../analytics/insights';import {pct} from '../utilities/format';
const Bars=({rows}:{rows:[string,number,string][]})=>{const max=Math.max(1,...rows.map(r=>r[1]));
 return <div className="space-y-1">{rows.map(([k,v,t])=><div key={k} className="flex items-center gap-2 text-xs num"><span className="w-20 text-muted">{k}</span><span className="flex-1"><span className="block h-2 rounded bg-accent" style={{width:`${v/max*100}%`}}/></span><span className="w-16 text-right">{t}</span></div>)}</div>;};
export function Insights({sessions}:{sessions:SessionRecord[]}){
 const [trials,set]=useState<TrialRecord[]>([]);
 useEffect(()=>{allTrials().then(set).catch(()=>{});},[sessions.length]);
 const sorted=[...sessions].sort((a,b)=>Date.parse(b.startedAt)-Date.parse(a.startedAt)),last=sorted[0];
 const rated=sorted.filter(s=>s.feedback&&s.mode!=='assessment');
 const byAlert=[...new Set(rated.map(s=>s.feedback!.alertness))].sort((a,b)=>a-b).map(n=>{
  const v=rated.filter(s=>s.feedback!.alertness===n).flatMap(s=>s.results.filter(r=>enough(r)&&r.accuracy!==null).map(r=>r.accuracy!));
  return{n,v:v.length?v.reduce((a,b)=>a+b,0)/v.length:null};});
 return(<div className="max-w-xl mb-4 space-y-3">
  <section className="card p-3 space-y-3"><h2 className="font-semibold">Last session, in detail</h2>
   {!last&&<p className="text-sm text-muted">No sessions yet.</p>}
   {last&&ROTATION.map(m=>{const t=trials.filter(x=>x.sessionId===last.id&&x.moduleId===m&&x.valid&&x.onsetMs>0);
    if(t.length<6||m==='logic'||m==='raven')return null;
    const t0=Math.min(...t.map(x=>x.onsetMs)),mins=new Map<number,TrialRecord[]>();
    t.forEach(x=>{const k=Math.floor((x.onsetMs-t0)/60000);mins.set(k,[...(mins.get(k)??[]),x]);});
    const rows=[...mins].sort((a,b)=>a[0]-b[0]).map(([k,v])=>{const rt=median(v.flatMap(x=>x.rtMs===null?[]:[x.rtMs])),sc=v.filter(x=>x.isCorrect!==null);
     return{k,rt,acc:sc.length?sc.filter(x=>x.isCorrect).length/sc.length:null};});
    const rts=t.flatMap(x=>x.rtMs===null?[]:[x.rtMs]),edges=[0,300,500,700,1000,1500,Infinity];
    return(<details key={m}><summary className="text-sm min-h-11">{NAMES[m]}</summary>
     <div className="text-xs text-muted my-1">Median reaction time by minute, with accuracy</div>
     <Bars rows={rows.map(r=>[`Minute ${r.k+1}`,r.rt??0,`${r.rt===null?'—':Math.round(r.rt)} · ${r.acc===null?'—':pct(r.acc)}`])}/>
     <div className="text-xs text-muted my-1">Reaction-time spread (ms)</div>
     <Bars rows={edges.slice(0,-1).map((lo,i)=>{const n=rts.filter(x=>x>=lo&&x<edges[i+1]!).length;return[i===5?'1500+':`${lo}–${edges[i+1]}`,n,String(n)];})}/></details>);})}</section>
  <section className="card p-3 space-y-2"><h2 className="font-semibold">Accuracy and alertness</h2>
   {rated.length<10?<p className="text-sm text-muted">Needs 10 rated sessions ({rated.length} so far).</p>:<><Bars rows={byAlert.map(a=>[`Rating ${a.n}`,a.v??0,a.v===null?'—':pct(a.v)])}/><p className="text-xs text-muted">A pattern here does not show cause. The mix of tasks and levels also differs.</p></>}</section>
  <section className="card p-3 space-y-1 text-sm"><h2 className="font-semibold">Progress summary</h2>
   <div className="num">{sessions.length} sessions · {new Date().toLocaleDateString()}</div>
   {ROTATION.map(m=>{const h=history(sessions,m,'accuracy');return <div key={m} className="num">{NAMES[m]}: {h.length?`${Math.round(h[h.length-1]!)}% latest training accuracy`:'no data'}</div>;})}
   <button className="btn noprint" onClick={()=>window.print()}>Print or save as PDF</button></section></div>);}
