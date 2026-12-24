import {newlyEarned} from '../analytics/milestones';
import {highlights} from '../analytics/highlights';
import {completionLines} from '../analytics/daily';
import {useEffect,useState} from 'react';import type {SessionRecord,TrialRecord} from '../types';
import {trialsFor,putSession} from '../storage/db';import {NAMES} from '../modules/registry';import {buildFeedback} from '../analytics/feedback';
import {backupReason} from '../storage/backup';import {lastBackup} from '../storage/prefs';
import {mmss,msf,pct} from '../utilities/format';import {AccBar,ClassifyInfo,TierChip} from './ui';
const Cell=({k,v}:{k:string;v:string})=><div><div className="text-muted text-[11px]">{k}</div><div className="num text-sm">{v}</div></div>;
export function Summary({s,sessions,all,onBackup,onClose}:{s:SessionRecord;sessions:SessionRecord[];all:SessionRecord[];onBackup:()=>void;onClose:()=>void}){
 const [tr,setTr]=useState<TrialRecord[]|null>(null),[al,setAl]=useState(s.feedback?.alertness??0),[note,setNote]=useState(s.feedback?.note??''),[saved,setSaved]=useState(!!s.feedback),[err,setErr]=useState('');
 useEffect(()=>{let ok=true;trialsFor(s.id).then(t=>{if(ok)setTr(t);}).catch(()=>{if(ok)setTr([]);});return()=>{ok=false;};},[s.id]);
 const f=buildFeedback(s,sessions,tr??[]),changes=s.results.flatMap(r=>r.levelChanges.map(c=>({m:r.moduleId,c}))),intr=s.interruptions.reduce((a,b)=>a+b.ms,0);
 const [hide,setHide]=useState(false),why=hide?null:backupReason(all,s,lastBackup());
 const save=async()=>{try{await putSession({...s,feedback:{alertness:al,note:note.slice(0,200)}});setSaved(true);setErr('');}catch{setErr('Could not save.');}};
 return(<div className="max-w-2xl mx-auto fade-in"><h2 className="font-semibold mb-2">Session summary</h2>
  <ul className="card p-3 mb-3 text-sm fade-in">{completionLines(s).map(l=><li key={l}>{l}</li>)}{newlyEarned(s,all).map(l=><li key={l}>✓ Milestone: {l}</li>)}</ul>
  {why&&<div className="card p-3 mb-3 flex flex-wrap items-center gap-2 text-sm" role="status"><span className="flex-1">{why} Consider a JSON backup.</span><button className="btn" onClick={onBackup}>Back up</button><button className="btn btn-ghost" onClick={()=>setHide(true)}>Dismiss</button></div>}
  <section className="card card-hero p-4 mb-3"><div className="flex items-center justify-between gap-3"><div><div className="text-[11px] tracking-widest text-muted">POOLED ACCURACY · ALL TASKS</div>
    <div className="text-3xl font-semibold num mt-0.5">{tr===null?'…':pct(f.pooledAcc)}</div></div><TierChip tier={f.tier}/></div>
   <div className="grid grid-cols-3 gap-3 mt-3"><Cell k="Mode" v={`${({daily:'Daily rotation',focused:'Focused',assessment:'Assessment',custom:'Custom'} as Record<string,string>)[s.mode]}${s.completed?'':' · ended early'}`}/><Cell k="Active time" v={mmss(s.activeMs)}/><Cell k="Scored trials" v={tr===null?'…':String(f.scored)}/></div>
   <p className="text-[11px] text-muted mt-3">Pooled across tasks with different difficulty, so use the per-task tiers below for detail.</p></section>
  <section className="card p-3 mb-3" aria-label="What stands out"><div className="text-xs text-muted mb-1">What stands out</div><ul className="space-y-1.5">{highlights(s,sessions).map(h=><li key={h.text} className="insight"><span className={`dot dot-${h.tone}`}/><span>{h.text}</span></li>)}</ul></section>
  <div className="grid gap-3">{f.modules.map(m=>{const r=m.result;return(<section key={m.moduleId} className="card p-3">
   <div className="flex items-center justify-between gap-2"><div className="font-medium">{NAMES[m.moduleId]}</div><TierChip tier={m.tier}/></div>
   {m.tier&&<div className="text-[11px] text-muted mt-0.5">{m.tier.blurb}</div>}
   <div className="mt-2"><AccBar acc={m.enough?r.accuracy:null} base={m.accBase.mean} tier={m.tier}/><div className="flex justify-between text-[10px] text-muted mt-1"><span>0%</span><span>shaded band = 70–80% target{m.accBase.mean!==null?' · white tick = your usual mean':''}</span><span>100%</span></div></div>
   <div className="grid grid-cols-3 gap-2 mt-2"><Cell k="Accuracy" v={m.enough?pct(r.accuracy):'—'}/><Cell k="Median RT" v={msf(r.medianRt)}/><Cell k="Valid / total" v={`${r.validTrials}/${r.trials}`}/></div>
   <ul className="mt-2 space-y-1.5">{m.insights.map((i,k)=><li key={k} className="insight"><span className={`dot dot-${i.tone}`}/><span>{i.text}</span></li>)}</ul></section>);})}</div>
  {f.quality.length>0&&<section className="card p-3 mt-3"><div className="text-xs text-muted mb-1">Data quality</div><ul className="space-y-1.5">{f.quality.map((q,k)=><li key={k} className="insight"><span className={`dot dot-${q.tone}`}/><span>{q.text}</span></li>)}</ul></section>}
  <section className="card p-3 mt-3"><div className="text-xs text-muted mb-1">Difficulty changes</div>{changes.length?changes.map(({m,c},i)=><div key={i} className="text-sm num">{NAMES[m]}: level {c.from} → {c.to} <span className="text-muted">({c.reason})</span></div>):<div className="text-sm text-muted">None this session.</div>}
   <div className="text-[11px] text-muted mt-2 num">Interruptions: {s.interruptions.length}{intr>0?` (${mmss(intr)} paused)`:''}</div></section>
  <section className="card p-3 mt-3"><div className="text-xs text-muted mb-2">Optional: how alert did you feel? 1 = very drowsy, 5 = very alert. Saved with this session and included in exports.</div>
   <div className="flex gap-2">{[1,2,3,4,5].map(n=><button key={n} className={`chip-btn ${al===n?'chip-btn-on':''}`} onClick={()=>{setAl(n);setSaved(false);}}>{n}</button>)}</div>
   <input className="field w-full mt-2" maxLength={200} value={note} onChange={e=>{setNote(e.target.value);setSaved(false);}} placeholder="Note (sleep, caffeine, distractions…)"/>
   <div className="flex items-center gap-3 mt-2"><button className="btn" disabled={!al||saved} onClick={()=>void save()}>{saved?'Saved':'Save'}</button>{err&&<span className="text-xs text-err">{err}</span>}</div></section>
  <div className="mt-3"><ClassifyInfo/></div><button className="btn btn-primary mt-4" onClick={onClose}>Close</button></div>);}
