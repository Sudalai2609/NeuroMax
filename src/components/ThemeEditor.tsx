import {useState} from 'react';
import {applyContrast,getPrefs,setPrefs} from '../storage/prefs';
import {CHROME,NAMES,PRESETS,STIM,TASKS,parseTheme,themeWarnings,toHash,validTheme,type Theme} from '../storage/theme';
export function ThemeEditor(){
 const [t,setT]=useState<Theme>(()=>{const x=getPrefs().theme;return validTheme(x)?x:{v:1};});
 const [task,setTask]=useState(''),[io,setIo]=useState(''),[msg,setMsg]=useState(''),[ack,setAck]=useState(false);
 const warn=themeWarnings(t,getPrefs().skin),ok=validTheme(t);
 const edit=(n:Theme)=>{setT(n);setAck(false);setMsg('');};
 const save=(n:Theme|undefined)=>{setPrefs({theme:n});applyContrast();setMsg(n?'Saved':'Default restored');};
 const tk=task as typeof TASKS[number]|'';
 const stim={...STIM,...t.stim,...(tk?t.tasks?.[tk]:{})};
 const setStim=(o:Record<string,string>)=>edit(tk?{...t,tasks:{...t.tasks,[tk]:{...t.tasks?.[tk],...o}}}:{...t,stim:{...t.stim,...o}});
 const row=(k:string,v:string,on:(v:string)=>void)=><label key={k} className="flex items-center gap-2 text-xs"><input type="color" value={/^#[0-9a-f]{6}$/i.test(v)?v:'#000000'} onChange={e=>on(e.target.value)} aria-label={`${k} picker`}/><input className="field w-24" value={v} maxLength={7} onChange={e=>on(e.target.value)} aria-label={`${k} hex`}/>{k}</label>;
 return(<details className="card p-4"><summary className="text-sm cursor-pointer">Theme builder</summary><div className="space-y-3 mt-3">
  <label className="flex gap-2 text-sm"><input type="checkbox" checked={!!t.chrome} onChange={e=>edit({...t,chrome:e.target.checked?{...CHROME}:undefined})}/>Custom app colours</label>
  {t.chrome&&<div className="grid gap-2">{Object.entries({...CHROME,...t.chrome}).map(([k,v])=>row(k,String(v),x=>edit({...t,chrome:{...t.chrome,[k]:x}})))}</div>}
  <select className="field" value={task} onChange={e=>setTask(e.target.value)} aria-label="Stimulus scope"><option value="">All tasks</option>{TASKS.map(x=><option key={x}>{x}</option>)}</select>
  <div className="flex flex-wrap gap-2">{Object.entries(PRESETS).map(([n,p])=><button key={n} className="chip-btn" onClick={()=>setStim({ink1:p[0]!,ink2:p[1]!,ink3:p[2]!,ink4:p[3]!})}>{n}</button>)}</div>
  <div className="grid gap-2">{Object.entries(stim).map(([k,v])=>row(k,String(v),x=>setStim({[k]:x})))}</div>
  <div className="grid grid-cols-4 gap-1">{(t.names??NAMES).map((n,i)=><input key={i} className="field w-full" value={n} maxLength={10} aria-label={`ink${i+1} name`} onChange={e=>{const names=[...(t.names??NAMES)];names[i]=e.target.value;edit({...t,names});}}/>)}</div>
  <p className="text-xs text-muted">Each name must describe its ink colour, or the Stroop task changes meaning.</p>
  <label className="flex gap-2 text-sm"><input type="checkbox" checked={!!t.borders} onChange={e=>edit({...t,borders:e.target.checked})}/>Line-style tags on inks (scored with colour-blind mode)</label>
  {!ok&&<p role="alert" className="text-xs text-err">Use #RRGGBB colours and four different one-word names.</p>}
  {ok&&warn.length>0&&<ul role="alert" className="text-xs text-err max-h-32 overflow-y-auto">{warn.map(w=><li key={w}>{w}</li>)}</ul>}
  <div className="flex flex-wrap gap-2">
   <button className="btn btn-primary" disabled={!ok} onClick={()=>{if(warn.length&&!ack){setAck(true);return;}save(t);}}>{ack?'Save anyway':'Save theme'}</button>
   <button className="btn" onClick={()=>{edit({v:1});save(undefined);}}>Restore default</button>
   <button className="btn" disabled={!ok} onClick={()=>setIo(toHash(t))}>Export hash</button>
   <button className="btn" disabled={!ok} onClick={()=>setIo(JSON.stringify(t))}>Export JSON</button>
   <button className="btn" onClick={()=>{const n=parseTheme(io);if(n){edit(n);setMsg('Loaded. Check, then save.');}else setMsg('Invalid theme');}}>Import</button></div>
  <textarea className="field w-full py-2" rows={3} value={io} onChange={e=>setIo(e.target.value)} aria-label="Theme JSON or hash"/>
  <p role="status" className="text-xs">{msg}</p></div></details>);}
