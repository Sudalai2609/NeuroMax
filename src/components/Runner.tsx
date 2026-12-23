import {useEffect,useRef,useState} from 'react';
import type {DifficultyProfile,LevelChange,Mode,ModuleId,SessionRecord,SessionMeta,Step,TrialRecord} from '../types';
import {Scheduler} from '../engines/scheduler';import {stamp} from '../engines/timing';
import {hiddenDuring} from '../engines/visibility';import {inputAt} from '../engines/input';
import {addTrial,saveActive,trialsFor} from '../storage/db';import {configStamp,mergeStamp} from '../storage/config';import {saveSession} from '../storage/finalize';
import {ASSESSMENT_LEVEL,START_LEVEL} from '../storage/stats';
import {NAMES,VIEWS} from '../modules/registry';import {mmss} from '../utilities/format';
export interface RunSpec{mode:Mode;slots:ModuleId[];slotMs:number;plan?:Step[];restore?:{id:string;activeMs:number;startedAt:string;changes:Record<string,LevelChange[]>;wall:number;interruptions:{at:number;ms:number}[];meta?:SessionMeta}}
export function Runner({spec,profiles,onDone}:{spec:RunSpec;profiles:Record<string,DifficultyProfile>;onDone:(r:SessionRecord)=>void}){
 const rs=spec.restore;
 const S=useRef<Scheduler|null>(null);
 if(!S.current)S.current=new Scheduler(spec.slots,spec.slotMs,rs?.activeMs??0,rs?[...rs.interruptions,{at:rs.activeMs,ms:Math.max(0,Date.now()-rs.wall)}]:[],spec.plan?.map(p=>p.min*60000));
 const sched=S.current;
 const id=useRef(rs?.id??crypto.randomUUID()).current,startedAt=useRef(rs?.startedAt??new Date().toISOString()).current;
 const meta=useRef(rs?.meta?mergeStamp(rs.meta,configStamp()):configStamp()).current;
 const trials=useRef<TrialRecord[]>([]),changes=useRef<Record<string,LevelChange[]>>(rs?.changes??{}),ended=useRef(false);
 const loaded=useRef<Promise<void>|null>(null);
 if(!loaded.current)loaded.current=rs?trialsFor(id).then(p=>{trials.current=[...p,...trials.current];}).catch(()=>{}):Promise.resolve();
 const [,force]=useState(0);
 const adaptive=spec.mode!=='assessment';
 const base=(m:ModuleId)=>adaptive?(profiles[m]?.level??START_LEVEL[m]):ASSESSMENT_LEVEL[m];
 const startLevel=(m:ModuleId)=>{const c=changes.current[m];return adaptive&&c&&c.length?c[c.length-1]!.to:base(m);};
 /** Every trial passes through here: trials overlapping a hidden-tab period are invalidated, and the input modality is attached. */
 const onTrial=(t:TrialRecord)=>{let x=t;const end=t.responseMs??stamp();
  if(t.valid&&t.onsetMs>0&&hiddenDuring(t.onsetMs,end))x={...t,valid:false,isCorrect:null,rtMs:null,error:'interrupted'};
  if(x.valid&&x.moduleId!=='gonogo'&&x.rtMs!==null&&x.rtMs<100)x={...x,valid:false,isCorrect:null,rtMs:null,error:'anticipatory'};   // Go/No-Go applies its own rule
  x={...x,input:t.responseMs!==null?inputAt(t.onsetMs,t.responseMs):'none'};
  trials.current.push(x);addTrial(x).catch(()=>{});};
 const snap=()=>saveActive({id:'current',sid:id,mode:spec.mode,slots:spec.slots,slotMs:spec.slotMs,plan:spec.plan,meta,activeMs:sched.elapsed(),startedAt,changes:changes.current,wall:Date.now(),interruptions:sched.interruptions}).catch(()=>{});
 const finish=(completed:boolean)=>{if(ended.current)return;ended.current=true;sched.pause();
  void loaded.current!.then(async()=>{
   const {rec,saved}=await saveSession({id,mode:spec.mode,startedAt,slots:spec.slots,slotMs:spec.slotMs,plan:spec.plan,meta,activeMs:sched.elapsed(),completed,interruptions:sched.interruptions},trials.current,changes.current,profiles);
   if(!saved)window.alert('This session could not be saved.');
   onDone(rec);});};
 useEffect(()=>{const e=()=>finish(false);addEventListener('coglab-end',e);return()=>removeEventListener('coglab-end',e);});
 const [armed,setArmed]=useState(false);
 useEffect(()=>{if(!armed)return;const h=setTimeout(()=>setArmed(false),3000);return()=>clearTimeout(h);},[armed]);
 useEffect(()=>{let lock:{release():Promise<void>}|null=null,off=false;
  const get=async()=>{try{const l=await (navigator as any).wakeLock?.request('screen');if(off)void l?.release();else lock=l??null;}catch{/* not available */}};
  const vis=()=>{if(!document.hidden)void get();};void get();document.addEventListener('visibilitychange',vis);
  return()=>{off=true;document.removeEventListener('visibilitychange',vis);void lock?.release().catch(()=>{});};},[]);
 useEffect(()=>{sched.start();
  const vis=()=>{if(document.hidden){sched.pause();void snap();}else sched.resume();};
  document.addEventListener('visibilitychange',vis);let n=0;
  const h=setInterval(()=>{if(sched.done()){clearInterval(h);finish(true);return;}force(x=>x+1);if(++n%10===0)void snap();},200);
  void snap();return()=>{clearInterval(h);document.removeEventListener('visibilitychange',vis);};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 const i=sched.slotIndex(),m=spec.slots[i]!,View=VIEWS[m];
 // Warm-up is skipped for the slot a session was resumed into.
 const [warmed,setWarmed]=useState(()=>rs?i:-1),wc=useRef({i:-1,n:0});
 const warm=spec.plan?.[i]?.warm??0,isWarm=warm>0&&warmed!==i;
 const onWarm=(t:TrialRecord)=>{if(wc.current.i!==i)wc.current={i,n:0};if(wc.current.n>=warm)return;
  onTrial({...t,valid:false,isCorrect:null,rtMs:null,error:'warmup'});if(++wc.current.n>=warm)setTimeout(()=>setWarmed(i),600);};
 return(<div role="region" aria-label={`${NAMES[m]} task, level ${startLevel(m)}`} data-testid="runner" data-module={m} data-mode={spec.mode} data-level={startLevel(m)} data-progress={(sched.elapsed()/sched.total).toFixed(3)} className="h-full flex flex-col p-4 max-w-3xl mx-auto">
  <div className="flex items-center justify-between text-sm"><div><span className="text-muted num">{i+1}/{spec.slots.length} · </span>{NAMES[m]}{!adaptive&&<span className="text-muted"> · fixed difficulty</span>}</div>
   <div className="num text-muted live">{mmss(sched.slotRemainingMs())}</div></div>
  <div className="progress my-2 live"><i style={{width:`${Math.min(100,sched.elapsed()/sched.total*100)}%`}}/></div>
  {isWarm&&<p className="text-xs text-muted">Warm-up · unscored</p>}
  <div className="flex-1 min-h-0 overflow-auto">{View?<View key={`${i}${isWarm}`} sessionId={id} level={startLevel(m)} adaptive={adaptive&&!isWarm} onTrial={isWarm?onWarm:onTrial} onLevel={c=>{if(isWarm)return;(changes.current[m]??=[]).push(c);}}/>
   :<p className="text-muted text-sm mt-8">This module is not implemented in this build.</p>}</div>
  <button data-testid="end-session" className="btn btn-ghost end-btn" onClick={()=>armed?finish(false):setArmed(true)}>{armed?'Tap again to end':'End session'}</button></div>);}
