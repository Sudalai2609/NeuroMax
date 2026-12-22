import {useEffect,useState} from 'react';import type {SessionRecord,TrialRecord} from '../types';
import {median} from '../engines/timing';import {trialsFor} from '../storage/db';import {NAMES} from '../modules/registry';
import {enough,rollingCompare} from '../analytics/series';import {mmss,msf,pct} from '../utilities/format';
const delta=(c:number|null,a:number|null,n:number,unit:string)=>n<3?`n=${n}/3`:a===null||c===null?'—':`${c-a>=0?'+':''}${(c-a).toFixed(unit==='pt'?1:0)}${unit==='pt'?' pt':' ms'}`;
export function Summary({s,sessions,onClose}:{s:SessionRecord;sessions:SessionRecord[];onClose:()=>void}){
 const [tr,setTr]=useState<TrialRecord[]|null>(null);
 useEffect(()=>{let ok=true;trialsFor(s.id).then(t=>{if(ok)setTr(t);}).catch(()=>{if(ok)setTr([]);});return()=>{ok=false;};},[s.id]);
 const all=tr??[],v=all.filter(t=>t.valid),sc=v.filter(t=>t.isCorrect!==null);
 const acc=sc.length?sc.filter(t=>t.isCorrect).length/sc.length:null,mrt=median(v.map(t=>t.rtMs).filter((x):x is number=>x!==null));
 const n=(e:string)=>all.filter(t=>t.error===e).length,intrMs=s.interruptions.reduce((a,b)=>a+b.ms,0);
 const changes=s.results.flatMap(r=>r.levelChanges.map(c=>`${NAMES[r.moduleId]}: level ${c.from} → ${c.to} (${c.reason})`));
 return(<div className="max-w-2xl"><h2 className="font-semibold">Session summary</h2>
  <p className="text-xs text-muted num mb-3">{s.mode} · {s.completed?'completed':'ended early'} · active time {mmss(s.activeMs)}</p>
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 text-xs num">
   {[['Overall accuracy',pct(acc)],['Median RT (pooled)',msf(mrt)],['Valid / total trials',tr===null?'…':`${v.length}/${all.length}`],['Errors (om/com/wrong)',`${n('omission')}/${n('commission')}/${n('wrong')}`]]
    .map(([k,x])=><div key={k} className="bg-surface border border-line rounded p-2"><div className="text-muted">{k}</div><div className="text-sm">{x}</div></div>)}</div>
  <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-muted text-xs text-left"><tr><th>Module</th><th>Acc.</th><th>Median RT</th><th>Valid/total</th><th>Acc. vs 7-day</th><th>RT vs 7-day</th></tr></thead>
   <tbody className="num">{s.results.map(r=>{const a=rollingCompare(sessions,s,r.moduleId,'accuracy'),t=rollingCompare(sessions,s,r.moduleId,'medianRt');
    return(<tr key={r.moduleId} className="border-t border-line"><td className="py-1 pr-2">{NAMES[r.moduleId]}</td><td>{pct(r.accuracy)}</td><td>{msf(r.medianRt)}</td>
     <td>{r.validTrials}/{r.trials}{!enough(r)&&r.validTrials>0?' *':''}</td><td>{delta(a.cur,a.avg,a.n,'pt')}</td><td>{delta(t.cur,t.avg,t.n,'ms')}</td></tr>);})}</tbody></table></div>
  <p className="text-xs text-muted mt-1">* below the minimum sample for comparisons. 7-day columns need at least 3 earlier sessions of the same kind.</p>
  <div className="mt-3 text-sm"><div className="text-xs text-muted mb-1">Difficulty changes</div>{changes.length?changes.map((c,i)=><div key={i}>{c}</div>):<div className="text-muted">None this session.</div>}</div>
  <div className="mt-3 text-xs text-muted num">Interrupted trials: {n('interrupted')} · anticipatory responses: {n('anticipatory')} · interruptions: {s.interruptions.length}{intrMs>0?` (${mmss(intrMs)} total)`:''}</div>
  <button className="mt-4 min-h-12 px-4 rounded border border-line" onClick={onClose}>Close</button></div>);}
