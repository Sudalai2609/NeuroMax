import {useEffect,useRef,useState} from 'react';
import type {LevelChange,Mode,ModuleId,SessionRecord,TrialRecord} from '../types';
import {Scheduler} from '../engines/scheduler';import {deviceInfo} from '../engines/timing';
import {addTrial,clearActive,putProfile,putSession,saveActive,trialsFor} from '../storage/db';
import {resultFrom,START_LEVEL} from '../storage/stats';import {NAMES,VIEWS} from '../modules/registry';import {mmss} from '../utilities/format';
export interface RunSpec{mode:Mode;slots:ModuleId[];slotMs:number;restore?:{id:string;activeMs:number;startedAt:string;changes:Record<string,LevelChange[]>}}
export function Runner({spec,levels,onDone}:{spec:RunSpec;levels:Record<string,number>;onDone:(r:SessionRecord)=>void}){
 const S=useRef<Scheduler|null>(null);if(!S.current)S.current=new Scheduler(spec.slots,spec.slotMs,spec.restore?.activeMs??0);
 const sched=S.current;
 const id=useRef(spec.restore?.id??crypto.randomUUID()).current,startedAt=useRef(spec.restore?.startedAt??new Date().toISOString()).current;
 const trials=useRef<TrialRecord[]>([]),changes=useRef<Record<string,LevelChange[]>>(spec.restore?.changes??{}),ended=useRef(false);
 const loaded=useRef<Promise<void>|null>(null);
 if(!loaded.current)loaded.current=spec.restore?trialsFor(id).then(p=>{trials.current=[...p,...trials.current];}).catch(()=>{}):Promise.resolve();
 const [,force]=useState(0);
 const snap=()=>saveActive({id:'current',sid:id,mode:spec.mode,slots:spec.slots,slotMs:spec.slotMs,activeMs:sched.elapsed(),startedAt,changes:changes.current}).catch(()=>{});
 const finish=(completed:boolean)=>{if(ended.current)return;ended.current=true;sched.pause();
  void loaded.current!.then(async()=>{
   const results=[...new Set(spec.slots)].map(m=>resultFrom(m,trials.current.filter(t=>t.moduleId===m),changes.current[m]??[],levels[m]??START_LEVEL[m]));
   const rec:SessionRecord={id,mode:spec.mode,startedAt,slots:spec.slots,slotMs:spec.slotMs,activeMs:sched.elapsed(),completed,interruptions:sched.interruptions,results,device:deviceInfo()};
   try{await putSession(rec);if(spec.mode!=='assessment')for(const r of results){const l=r.levelChanges[r.levelChanges.length-1];if(l)await putProfile({moduleId:r.moduleId,level:l.to});}await clearActive();}catch{/* storage failure: still show summary */}
   onDone(rec);});};
 useEffect(()=>{sched.start();
  const vis=()=>{if(document.hidden){sched.pause();void snap();}else sched.resume();};
  document.addEventListener('visibilitychange',vis);let n=0;
  const h=setInterval(()=>{if(sched.done()){clearInterval(h);finish(true);return;}force(x=>x+1);if(++n%10===0)void snap();},200);
  void snap();return()=>{clearInterval(h);document.removeEventListener('visibilitychange',vis);};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 const i=sched.slotIndex(),m=spec.slots[i]!,View=VIEWS[m],adaptive=spec.mode!=='assessment';
 const level=adaptive?(levels[m]??START_LEVEL[m]):START_LEVEL[m];
 return(<div className="h-full flex flex-col p-4 max-w-3xl mx-auto">
  <div className="flex items-center justify-between text-sm"><div><span className="text-muted num">{i+1}/{spec.slots.length} · </span>{NAMES[m]}</div>
   <div className="num text-muted">{mmss(sched.slotRemainingMs())}</div></div>
  <div className="h-1 bg-surface my-2"><div className="h-1 bg-accent" style={{width:`${Math.min(100,sched.elapsed()/sched.total*100)}%`}}/></div>
  <div className="flex-1 min-h-0">{View?<View key={i} sessionId={id} level={level} adaptive={adaptive}
    onTrial={t=>{trials.current.push(t);addTrial(t).catch(()=>{});}} onLevel={c=>{(changes.current[m]??=[]).push(c);}}/>
   :<p className="text-muted text-sm mt-8">This module is not implemented in this build yet (Stage 3). Its time slot still runs.</p>}</div>
  <button className="self-end min-h-11 px-3 text-sm text-muted border border-line rounded" onClick={()=>finish(false)}>End session</button></div>);}
