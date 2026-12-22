import {useCallback,useEffect,useState} from 'react';import type {DifficultyProfile,SessionRecord} from '../types';
import {allProfiles,allSessions,loadActive} from '../storage/db';import {ROTATION,SLOT_MS} from '../engines/scheduler';
import {Dashboard} from './Dashboard';import {Train} from './Train';import {Runner,type RunSpec} from './Runner';import {Summary} from './Summary';import {Analytics} from './Analytics';
type View='dash'|'train'|'run'|'summary'|'analytics'|'data';
const NAV:[View,string][]=[['dash','Dashboard'],['train','Train'],['analytics','Analytics'],['data','Data']];
export function App(){
 const [view,setView]=useState<View>('dash'),[sessions,setS]=useState<SessionRecord[]>([]),[profiles,setP]=useState<Record<string,DifficultyProfile>>({});
 const [active,setActive]=useState<any>(null),[spec,setSpec]=useState<RunSpec|null>(null),[last,setLast]=useState<SessionRecord|null>(null);
 const reload=useCallback(async()=>{try{setS(await allSessions());setP(Object.fromEntries((await allProfiles()).map(p=>[p.moduleId,p as DifficultyProfile])));setActive((await loadActive())??null);}catch{/* empty store */}},[]);
 useEffect(()=>{void reload();},[reload]);
 const run=(s:RunSpec)=>{setSpec(s);setView('run');};
 if(view==='run'&&spec)return <Runner spec={spec} profiles={profiles} onDone={r=>{setLast(r);setSpec(null);void reload();setView('summary');}}/>;
 const tab=(v:View)=>view===v||(v==='dash'&&view==='summary');
 const btn=(v:View,l:string,c:string)=><button key={v} className={`${c} ${tab(v)?'text-accent':'text-muted'}`} onClick={()=>setView(v)}>{l}</button>;
 return(<div className="h-full flex flex-col md:flex-row">
  <nav className="hidden md:flex flex-col w-48 border-r border-line p-3 gap-1">{NAV.map(([v,l])=>btn(v,l,'min-h-11 text-left px-2'))}</nav>
  <main className="flex-1 overflow-y-auto p-4 pb-20 md:pb-4">
   {view==='dash'&&<Dashboard sessions={sessions} profiles={profiles} active={active} onDaily={()=>run({mode:'daily',slots:ROTATION,slotMs:SLOT_MS})}
     onResume={()=>run({mode:active.mode,slots:active.slots,slotMs:active.slotMs,restore:{id:active.sid,activeMs:active.activeMs,startedAt:active.startedAt,changes:active.changes??{},wall:active.wall??Date.now(),interruptions:active.interruptions??[]}})}/>}
   {view==='train'&&<Train onStart={run}/>}
   {view==='summary'&&last&&<Summary s={last} sessions={sessions} onClose={()=>setView('dash')}/>}
   {view==='analytics'&&<Analytics sessions={sessions}/>}
   {view==='data'&&<p className="text-muted text-sm">Export, import and data reset: Stage 7.</p>}</main>
  <nav className="md:hidden fixed bottom-0 inset-x-0 grid grid-cols-4 bg-surface border-t border-line" style={{paddingBottom:'env(safe-area-inset-bottom)'}}>{NAV.map(([v,l])=>btn(v,l,'min-h-14 text-xs'))}</nav></div>);}
