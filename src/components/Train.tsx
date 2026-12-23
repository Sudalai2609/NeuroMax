import {useState} from 'react';import {getPrefs,setPrefs} from '../storage/prefs';import type {Step} from '../types';import type {Mode,ModuleId} from '../types';import {ROTATION,SLOT_MS} from '../engines/scheduler';import {NAMES} from '../modules/registry';import type {RunSpec} from './Runner';
const MODES:[Mode,string,string][]=[['daily','Daily Rotation','18 min · all six modules · 3 min each · adaptive'],['focused','Focused Training','One module · 3, 5 or 10 min · adaptive'],['assessment','Assessment','All six · 3 min each · fixed standard difficulty · stored separately'],['custom','Custom','Your own queue, minutes and warm-ups · adaptive']];
export function Train({onStart}:{onStart:(s:RunSpec)=>void}){
 const [mode,setMode]=useState<Mode>('daily'),[mod,setMod]=useState<ModuleId>('nback'),[min,setMin]=useState(5);
 const [q,setQ]=useState<Step[]>(()=>{const s=getPrefs().queue as Step[];return s.length?s:[{m:'nback',min:3,warm:0}];});
 const save=(x:Step[])=>{setQ(x);setPrefs({queue:x});},edit=(i:number,p:Partial<Step>)=>save(q.map((s,j)=>j===i?{...s,...p}:s));
 const move=(i:number)=>{const x=[...q];[x[i-1],x[i]]=[x[i]!,x[i-1]!];save(x);};
 const num=(v:string,lo:number,hi:number)=>Math.min(hi,Math.max(lo,Math.round(Number(v))||lo));
 const B=(on:boolean)=>`opt ${on?'opt-on':''}`;
 return(<div className="max-w-xl"><h2 className="font-semibold mb-3">Training mode</h2>
  <div className="grid gap-2">{MODES.map(([k,t,d])=><button key={k} className={B(mode===k)} onClick={()=>setMode(k)}><div>{t}</div><div className="text-xs text-muted">{d}</div></button>)}</div>
  {mode==='focused'&&<div className="mt-4 grid gap-2"><div className="grid grid-cols-2 gap-2">{ROTATION.map(m=><button key={m} className={B(mod===m)} onClick={()=>setMod(m)}>{NAMES[m]}</button>)}</div>
   <div className="grid grid-cols-3 gap-2">{[3,5,10].map(n=><button key={n} className={B(min===n)} onClick={()=>setMin(n)}>{n}&nbsp;min</button>)}</div></div>}
  {mode==='custom'&&<div className="mt-4 grid gap-2">{q.map((s,i)=><div key={i} className="card p-2 flex flex-wrap items-center gap-2 text-sm">
   <select aria-label="Task" className="opt flex-1" value={s.m} onChange={e=>edit(i,{m:e.target.value as ModuleId})}>{ROTATION.map(m=><option key={m} value={m}>{NAMES[m]}</option>)}</select>
   <label>min <input className="opt w-16" type="number" min={1} max={30} value={s.min} onChange={e=>edit(i,{min:num(e.target.value,1,30)})}/></label>
   <label>warm-ups <input className="opt w-16" type="number" min={0} max={10} value={s.warm} onChange={e=>edit(i,{warm:num(e.target.value,0,10)})}/></label>
   <button className="btn btn-ghost" aria-label="Move up" disabled={!i} onClick={()=>move(i)}>↑</button><button className="btn btn-ghost" aria-label="Remove" disabled={q.length<2} onClick={()=>save(q.filter((_,j)=>j!==i))}>✕</button></div>)}
   <button className="btn btn-ghost" disabled={q.length>=12} onClick={()=>save([...q,{m:'stroop',min:3,warm:0}])}>Add task</button>
   <p className="text-xs text-muted">{q.reduce((a,s)=>a+s.min,0)} min total, warm-ups included.</p></div>}
  <button className="btn btn-primary mt-4 w-full" onClick={()=>onStart(mode==='custom'?{mode,slots:q.map(s=>s.m),slotMs:q[0]!.min*60000,plan:q}:mode==='focused'?{mode,slots:[mod],slotMs:min*60000}:{mode,slots:ROTATION,slotMs:SLOT_MS})}>Start</button></div>);}
