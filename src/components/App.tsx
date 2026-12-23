import {useCallback,useEffect,useState} from 'react';import type {DifficultyProfile,SessionRecord} from '../types';
import {salvage} from '../storage/finalize';import {allProfiles,allSessions,loadActive} from '../storage/db';import {ROTATION,SLOT_MS} from '../engines/scheduler';
import {Dashboard} from './Dashboard';import {Train} from './Train';import {Runner,type RunSpec} from './Runner';import {Summary} from './Summary';import {Analytics} from './Analytics';import {sameStroopMode} from '../analytics/series';import {comparable} from '../storage/config';import {getPrefs} from '../storage/prefs';import {Insights} from './Insights';import {History} from './History';import {Data} from './Data';import {Settings} from './Settings';import {Report} from './Report';
type View='dash'|'train'|'run'|'summary'|'analytics'|'data'|'settings';
import {SANDBOX} from '../testing/sandbox';
const NAV:[View,string][]=[['dash','Dashboard'],['train','Train'],['analytics','Analytics'],['data','Data'],['settings','Settings']];
const PATH:Record<string,string>={dash:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',train:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM10 8l6 4-6 4z',analytics:'M5 20V11M12 20V4M19 20v-6',
 settings:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
 data:'M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3'};
const Icon=({v}:{v:string})=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATH[v]}/></svg>;
export function App(){
 const [view,setView]=useState<View>('dash'),[sessions,setS]=useState<SessionRecord[]>([]),[profiles,setP]=useState<Record<string,DifficultyProfile>>({}),[update,setUpdate]=useState(false);
 const [active,setActive]=useState<any>(null),[spec,setSpec]=useState<RunSpec|null>(null),[last,setLast]=useState<SessionRecord|null>(null);
 const reload=useCallback(async()=>{try{setS(await allSessions());setP(Object.fromEntries((await allProfiles()).map(p=>[p.moduleId,p as DifficultyProfile])));setActive((await loadActive())??null);}catch{/* empty store */}},[]);
 useEffect(()=>{void reload();const u=()=>setUpdate(true);window.addEventListener('coglab-update',u);return()=>window.removeEventListener('coglab-update',u);},[reload]);
 const shown=sameStroopMode(sessions,getPrefs().colourBlind);
 const run=async(s:RunSpec)=>{if(!s.restore){try{const a=await loadActive();if(a){await salvage(a,profiles);await reload();}}catch{/* storage unavailable */}}start(s);};
 const start=(s:RunSpec)=>{setSpec(s);setView('run');};
 useEffect(()=>{if(!SANDBOX)return;const h=(e:Event)=>void run((e as CustomEvent).detail);addEventListener('coglab-run',h);return()=>removeEventListener('coglab-run',h);});
 if(view==='run'&&spec)return <Runner spec={spec} profiles={profiles} onDone={r=>{setLast(r);setSpec(null);void reload();setView('summary');}}/>;
 const tab=(v:View)=>view===v||(v==='dash'&&view==='summary');
 const btn=(v:View,l:string)=><button key={v} className={`navbtn ${tab(v)?'navbtn-on':''}`} aria-current={tab(v)?'page':undefined} data-testid={`nav-${v}`} onClick={()=>setView(v)}><Icon v={v}/><span>{l}</span></button>;
 return(<div className="h-full flex flex-col md:flex-row">
  {update&&<div className="toast glass" role="status" style={{borderColor:'rgba(56,189,248,.5)'}}><span>A new version is installed.</span><button className="btn btn-primary" style={{minHeight:36,padding:'0 14px'}} onClick={()=>location.reload()}>Reload</button></div>}
  <nav className="hidden md:flex flex-col w-52 border-r glass p-3 gap-1" style={{borderColor:'rgba(148,163,184,.16)'}}><div className="px-3 py-3 text-[11px] tracking-[0.2em] text-muted">COGNITIVE LAB</div>{NAV.map(([v,l])=>btn(v,l))}</nav>
  <main className="flex-1 overflow-y-auto p-4 pb-24 md:pb-6"><div key={view} className="fade-in">
   {view==='dash'&&<Dashboard sessions={comparable(shown)} profiles={profiles} active={active} onDaily={()=>run({mode:'daily',slots:ROTATION,slotMs:SLOT_MS})}
     onResume={()=>run({mode:active.mode,slots:active.slots,slotMs:active.slotMs,plan:active.plan,restore:{id:active.sid,activeMs:active.activeMs,startedAt:active.startedAt,changes:active.changes??{},wall:active.wall??Date.now(),interruptions:active.interruptions??[],meta:active.meta}})}/>}
   {view==='train'&&<Train onStart={run}/>}
   {view==='summary'&&last&&<Summary s={last} sessions={comparable(shown,last)} all={sessions} onBackup={()=>setView('data')} onClose={()=>setView('dash')}/>}
   {view==='analytics'&&<><Report sessions={comparable(shown)}/><Insights sessions={comparable(shown)}/><History sessions={sessions}/><Analytics sessions={shown}/></>}
   {view==='settings'&&<Settings/>}
   {view==='data'&&<Data onChanged={()=>void reload()}/>}</div></main>
  <nav className="md:hidden fixed bottom-0 inset-x-0 grid grid-cols-5 glass border-t" style={{paddingBottom:'env(safe-area-inset-bottom)',borderColor:'rgba(148,163,184,.16)'}}>{NAV.map(([v,l])=>btn(v,l))}</nav></div>);}
