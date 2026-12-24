import type {DifficultyProfile,ModuleId,SessionRecord} from '../types';import {dashboardStats,START_LEVEL} from '../storage/stats';
import {Milestones} from './Milestones';import {Daily} from './Daily';import type {Briefing} from '../analytics/daily';
import {lastBackup} from '../storage/prefs';
import {weakSpot} from '../analytics/insights';
import {ROTATION} from '../engines/scheduler';import {NAMES} from '../modules/registry';import {LEVEL_MAX,enough,history} from '../analytics/series';
import {tierOf,vsBaseline} from '../analytics/classify';import {msf,pct} from '../utilities/format';import {ClassifyInfo,LevelBar,Spark,TierChip} from './ui';
const Cell=({k,v}:{k:string;v:string})=><div><div className="text-muted text-[11px]">{k}</div><div className="num text-sm">{v}</div></div>;
export function Dashboard({sessions,all,profiles,active,onDaily,onStart,onResume}:{all:SessionRecord[];onStart:(b:Briefing)=>void;sessions:SessionRecord[];profiles:Record<string,DifficultyProfile>;active:any;onDaily:()=>void;onResume:()=>void}){
 const st=dashboardStats(sessions);
 return(<div className="max-w-3xl mx-auto"><header className="mb-4 fade-in"><h1 className="text-xl font-semibold tracking-wide">COGNITIVE LAB</h1>
   <p className="text-muted text-xs mt-1">Private and local-only. Scores describe performance on these tasks, not general intelligence.</p></header>
  <Daily sessions={all} resume={active?onResume:null} onStart={onStart} onDaily={onDaily}/>
  <Milestones sessions={all}/>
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
