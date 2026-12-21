import {useState} from 'react';import type {Mode,ModuleId} from '../types';import {ROTATION,SLOT_MS} from '../engines/scheduler';import {NAMES} from '../modules/registry';import type {RunSpec} from './Runner';
const MODES:[Mode,string,string][]=[['daily','Daily Rotation','18 min · all six modules · 3 min each · adaptive'],['focused','Focused Training','One module · 5 or 10 min · adaptive'],['assessment','Assessment','All six · 3 min each · fixed standard difficulty · stored separately']];
export function Train({onStart}:{onStart:(s:RunSpec)=>void}){
 const [mode,setMode]=useState<Mode>('daily'),[mod,setMod]=useState<ModuleId>('nback'),[min,setMin]=useState(5);
 const B=(on:boolean)=>`min-h-12 px-3 rounded border text-left ${on?'border-accent text-accent':'border-line'}`;
 return(<div className="max-w-xl"><h2 className="font-semibold mb-3">Training mode</h2>
  <div className="grid gap-2">{MODES.map(([k,t,d])=><button key={k} className={B(mode===k)} onClick={()=>setMode(k)}><div>{t}</div><div className="text-xs text-muted">{d}</div></button>)}</div>
  {mode==='focused'&&<div className="mt-4 grid gap-2"><div className="grid grid-cols-2 gap-2">{ROTATION.map(m=><button key={m} className={B(mod===m)} onClick={()=>setMod(m)}>{NAMES[m]}</button>)}</div>
   <div className="grid grid-cols-2 gap-2">{[5,10].map(n=><button key={n} className={B(min===n)} onClick={()=>setMin(n)}>{n} minutes</button>)}</div></div>}
  <button className="mt-4 min-h-12 w-full rounded bg-accent text-bg font-medium" onClick={()=>onStart(mode==='focused'?{mode,slots:[mod],slotMs:min*60000}:{mode,slots:ROTATION,slotMs:SLOT_MS})}>Start</button></div>);}
