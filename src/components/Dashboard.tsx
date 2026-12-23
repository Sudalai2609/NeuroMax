import type {DifficultyProfile,ModuleId,SessionRecord} from '../types';import {dashboardStats,START_LEVEL} from '../storage/stats';
import {lastBackup} from '../storage/prefs';
import {weakSpot} from '../analytics/insights';
import {ROTATION} from '../engines/scheduler';import {NAMES} from '../modules/registry';import {LEVEL_MAX,enough,history} from '../analytics/series';
import {tierOf,vsBaseline} from '../analytics/classify';import {mmss,msf,pct} from '../utilities/format';import {ClassifyInfo,LevelBar,Spark,TierChip} from './ui';
const Hive=({sessions}:{sessions:SessionRecord[]})=>{const days=new Set(sessions.map(s=>new Date(s.startedAt).toDateString()));
 const list=Array.from({length:35},(_,i)=>{const d=new Date();d.setDate(d.getDate()-34+i);return days.has(d.toDateString());});
 return(<section className="card p-4 mb-4 flex items-center justify-between gap-3"><div className="hive" role="img" aria-label={`${list.filter(Boolean).length} training days in the last 35`}>{list.map((on,i)=><i key={i} className={on?'on':''}/>)}</div><div className="text-right"><div className="num text-2xl">{list.filter(Boolean).length}</div><div className="text-xs text-muted">days of last 35</div></div></section>);};
const Cell=({k,v}:{k:string;v:string})=><div><div className="text-muted text-[11px]">{k}</div><div className="num text-sm">{v}</div></div>;
export function Dashboard({sessions,profiles,active,onDaily,onResume}:{sessions:SessionRecord[];profiles:Record<string,DifficultyProfile>;active:any;onDaily:()=>void;onResume:()=>void}){
 const st=dashboardStats(sessions),last=[...sessions].filter(s=>s.mode!=='assessment').sort((a,b)=>Date.parse(b.startedAt)-Date.parse(a.startedAt))[0];
 return(<div className="max-w-3xl mx-auto"><header className="mb-4 fade-in"><h1 className="text-xl font-semibold tracking-wide">COGNITIVE LAB</h1>
   <p className="text-muted text-xs mt-1">Private and local-only. Scores describe performance on these tasks, not general intelligence.</p></header>
  <section className="card card-hero p-4 mb-4 fade-in flex flex-wrap items-center justify-between gap-3">
   <div><div className="text-[11px] tracking-widest text-muted">TODAY</div><div className="text-base mt-0.5">{st.today?'Daily Rotation completed':'Daily Rotation not yet completed'}</div>
    <div className="text-xs text-muted num mt-1">Total training time {mmss(st.totalMs)} · {sessions.length} sessions{last?` · last ${new Date(last.startedAt).toLocaleDateString()}`:''}</div></div>
   <div className="flex gap-2">{active&&<button className="btn" onClick={onResume}>Resume session</button>}<button className="btn btn-primary" onClick={onDaily}>Start Daily Rotation · 18:00</button></div></section>
  <Hive sessions={sessions}/>
  {sessions.length>0&&Date.now()-lastBackup()>14*864e5&&<p className="card p-3 mb-4 text-sm" role="status">{lastBackup()?'Your last backup is over 14 days old.':'No backup recorded yet.'} Open the Data tab to save or share one.</p>}
  {(()=>{const w=weakSpot(sessions,ROTATION);return w&&<p className="card p-3 mb-4 text-sm">{NAMES[w]} is furthest below your usual. Consider a focused 5 minutes.</p>;})()}
  <div className="grid sm:grid-cols-2 gap-3">{ROTATION.map((m:ModuleId,i)=>{const s=st.perModule[m],r=s.last,h=history(sessions,m,'accuracy',{limit:12}),prof=profiles[m],lv=prof?.level??START_LEVEL[m];
   const tier=r&&enough(r)?tierOf(m,r.accuracy):null,tr=vsBaseline(h.slice(0,-1),h[h.length-1]??null,true),arrow=tr.state==='above'?'▲ above your usual':tr.state==='below'?'▼ below your usual':tr.state==='within'?'● in your usual range':'';
   return(<div key={m} className="card p-3 fade-in" style={{animationDelay:`${i*35}ms`}}>
    <div className="flex items-start justify-between gap-2"><div><div className="text-[11px] text-muted num">0{i+1}</div><div className="font-medium leading-tight">{NAMES[m]}</div></div><TierChip tier={tier}/></div>
    <div className="mt-2 flex items-end justify-between gap-3"><div className="grid grid-cols-2 gap-x-5"><Cell k="Last accuracy" v={r&&enough(r)?pct(r.accuracy):'—'}/><Cell k="Median RT" v={msf(r?.medianRt??null)}/></div><div className="text-accent"><Spark values={h}/></div></div>
    <div className="mt-3"><LevelBar level={lv} max={LEVEL_MAX[m]} peak={prof?.peak??lv}/><div className="flex justify-between text-[11px] text-muted mt-1 num"><span>Level {lv} of {LEVEL_MAX[m]}{prof?.peak&&prof.peak>lv?` · peak ${prof.peak}`:''}</span><span>{prof?.highestCompleted?`cleared ${prof.highestCompleted}`:'none cleared yet'}</span></div></div>
    <div className="text-[11px] text-muted mt-1 num">{s.n<3?`Recent accuracy: insufficient data (${s.n} of 3 sessions)`:`Recent accuracy (last ${s.n}): ${pct(s.recentAcc)}`}{arrow&&s.n>=3?` · ${arrow}`:''}</div></div>);})}</div>
  <div className="mt-4"><ClassifyInfo/></div></div>);}
