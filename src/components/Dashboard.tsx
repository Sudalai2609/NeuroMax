import type {DifficultyProfile,ModuleId,SessionRecord} from '../types';import {dashboardStats,START_LEVEL} from '../storage/stats';
import {ROTATION} from '../engines/scheduler';import {NAMES} from '../modules/registry';import {mmss,msf,pct} from '../utilities/format';
export function Dashboard({sessions,profiles,active,onDaily,onResume}:{sessions:SessionRecord[];profiles:Record<string,DifficultyProfile>;active:any;onDaily:()=>void;onResume:()=>void}){
 const st=dashboardStats(sessions);
 return(<div><h1 className="text-lg font-semibold tracking-wide">COGNITIVE LAB</h1>
  <p className="text-muted text-xs mb-4">Local-only. Measures performance on the trained tasks; no claim of transfer to general intelligence.</p>
  <div className="bg-surface border border-line rounded p-3 mb-4 flex flex-wrap items-center justify-between gap-3">
   <div><div className="text-xs text-muted">TODAY</div><div>{st.today?'Daily Rotation completed':'Daily Rotation not yet completed'}</div>
    <div className="text-xs text-muted num">Total training time {mmss(st.totalMs)} · {sessions.length} sessions</div></div>
   <div className="flex gap-2">{active&&<button className="min-h-12 px-4 rounded border border-line" onClick={onResume}>Resume session</button>}
    <button className="min-h-12 px-4 rounded bg-accent text-bg font-medium" onClick={onDaily}>Start Daily Rotation · 18:00</button></div></div>
  <div className="grid sm:grid-cols-2 gap-3">{ROTATION.map((m:ModuleId,i)=>{const s=st.perModule[m];return(
   <div key={m} className="bg-surface border border-line rounded p-3"><div className="flex justify-between"><span>{NAMES[m]}</span><span className="text-xs text-muted num">0{i+1}</span></div>
    <div className="grid grid-cols-3 gap-2 mt-2 text-xs"><Cell k="Level / done" v={`${profiles[m]?.level??START_LEVEL[m]} / ${profiles[m]?.highestCompleted||'—'}`}/><Cell k="Last acc." v={pct(s.last?.accuracy??null)}/><Cell k="Median RT" v={msf(s.last?.medianRt??null)}/></div>
    <div className="text-xs text-muted mt-2 num">{s.n<3?`Recent accuracy: insufficient data (${s.n} session${s.n===1?'':'s'}, need 3)`:`Recent accuracy (last ${s.n}): ${pct(s.recentAcc)}`}</div></div>);})}</div></div>);}
const Cell=({k,v}:{k:string;v:string})=><div><div className="text-muted">{k}</div><div className="num text-sm">{v}</div></div>;
