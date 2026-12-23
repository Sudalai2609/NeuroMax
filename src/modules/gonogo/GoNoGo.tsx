import {useEffect,useRef,useState} from 'react';
import type {ErrorClass,ModuleViewProps} from '../../types';
import {Adaptive} from '../../engines/adaptive';import {actionOf,keyLabel} from '../../engines/keys';import {getPrefs} from '../../storage/prefs';
import {cue} from '../../engines/audio';
import {stamp} from '../../engines/timing';import {randInt} from '../../utilities/rng';
/** Response deadline per level. */
export const deadlineFor=(l:number)=>[1100,1000,900,800,700,620,550,500,470,440,410,380][l-1]!;
type Kind='go'|'nogo';
interface Cur{kind:Kind|null;isi:number;dl:number;onset:number}
export function GoNoGo({sessionId,level,adaptive,onTrial,onLevel}:ModuleViewProps){
 const L0=Math.min(12,Math.max(1,level));
 const [stim,setStim]=useState<Kind|null>(null);
 const R=useRef({lvl:L0,trial:0,cur:null as Cur|null,lastEnd:-1e9,timers:[] as number[],dead:false});
 const pressRef=useRef<()=>void>(()=>{});
 useEffect(()=>{
  const S=R.current,A=new Adaptive(S.lvl,12,16,8);
  const later=(f:()=>void,ms:number)=>{S.timers.push(window.setTimeout(f,ms));};
  const log=(c:Cur,respT:number|null,ok:boolean|null,valid:boolean,err:ErrorClass)=>onTrial({sessionId,moduleId:'gonogo',trial:S.trial+(c.kind?0:1),level:S.lvl,
   stimulus:{kind:c.kind,isi:c.isi,deadline:c.dl},correct:c.kind==='go'?'press':c.kind==='nogo'?'withhold':null,response:respT===null?null:'press',isCorrect:ok,
   onsetMs:c.onset,responseMs:respT,rtMs:respT===null||c.kind===null||!c.onset?null:respT-c.onset,valid,error:err});
  const finish=(respT:number|null)=>{const c=S.cur;if(!c)return;S.cur=null;S.lastEnd=stamp();S.timers.forEach(clearTimeout);S.timers=[];setStim(null);
   let ok:boolean|null=null,valid=true,err:ErrorClass='none';
   if(c.kind==='go'){if(respT===null){ok=false;err='omission';}else if(respT-c.onset<100){valid=false;err='anticipatory';}else ok=true;}
   else if(respT===null)ok=true;else{ok=false;err='commission';}
   log(c,respT,ok,valid,err);
   if(adaptive){const ch=A.record(err==='anticipatory'?{falseStart:true}:err==='omission'?{lapse:true}:{ok:ok===true,rt:c.kind==='go'&&respT!==null?respT-c.onset:null,commission:err==='commission'});
    if(ch){S.lvl=A.level;onLevel({...ch,atTrial:S.trial});}}
   schedule();};
  const schedule=()=>{if(S.dead)return;const isi=randInt(Math.random,1000,6000),kind:Kind=Math.random()<(S.lvl<9?0.8:0.8-(S.lvl-8)*0.025)?'go':'nogo';
   later(()=>{const c:Cur={kind,isi,dl:deadlineFor(S.lvl),onset:0};S.cur=c;S.trial++;setStim(kind);
    requestAnimationFrame(()=>{if(S.dead||S.cur!==c)return;c.onset=stamp();later(()=>finish(null),c.dl);});},isi+getPrefs().pauseMs);};
  pressRef.current=()=>{const t=stamp();if(S.dead||t-S.lastEnd<250+getPrefs().pauseMs)return;const c=S.cur;
   if(!c||c.onset===0){log({kind:null,isi:0,dl:0,onset:t},t,null,false,'anticipatory');S.lastEnd=t;if(adaptive)A.record({falseStart:true});return;}  // false start: nothing on screen
   finish(t);};
  const key=(e:KeyboardEvent)=>{if(actionOf('gonogo',e.key)&&!e.repeat){e.preventDefault();pressRef.current();}};
  document.addEventListener('keydown',key);schedule();cue(660);
  return()=>{cue(440);S.dead=true;S.timers.forEach(clearTimeout);document.removeEventListener('keydown',key);
   if(S.cur){const c=S.cur;S.cur=null;log(c,null,null,false,'interrupted');}};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 return(<div data-task="gonogo" className="h-full flex flex-col items-center justify-center select-none">
  <div className="relative w-40 h-40 flex items-center justify-center">
   <span className="absolute text-muted text-3xl" style={{opacity:stim?0:1}}>+</span>
   {stim&&<span className="sr-only" role="status">{stim} stimulus</span>}{stim==='go'&&<div className="w-24 h-24 rounded-full" style={{background:'var(--stim-go,#34D399)'}}/>}
   {stim==='nogo'&&<div className="w-24 h-24 rounded-full border-8" style={{borderColor:'var(--stim-go,#34D399)'}}/>}</div>
  <button className="btn mt-6 w-full max-w-sm text-lg" style={{minHeight:96}} onPointerDown={()=>pressRef.current()} onClick={ev=>{if(ev.detail===0)pressRef.current();}} data-testid="gonogo-press">RESPOND<span className="kbd"> ({keyLabel('gonogo.press')})</span></button>
  <p className="text-xs text-muted mt-3">Solid circle: respond. Hollow ring: withhold.</p></div>);}
