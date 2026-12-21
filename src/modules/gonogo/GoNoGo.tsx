import {useEffect,useRef,useState} from 'react';
import type {ErrorClass,ModuleViewProps} from '../../types';
import {stamp} from '../../engines/timing';import {Staircase} from '../../engines/staircase';import {randInt} from '../../utilities/rng';
/** Response deadline per level: 1100 ms (L1) .. 700 ms (L5). Kept wide so ordinary vigilance is still measured. */
export const deadlineFor=(l:number)=>1200-100*l;
type Kind='go'|'nogo';
interface Cur{kind:Kind|null;isi:number;dl:number;onset:number}
export function GoNoGo({sessionId,level,adaptive,onTrial,onLevel}:ModuleViewProps){
 const L0=Math.min(5,Math.max(1,level));
 const [stim,setStim]=useState<Kind|null>(null);
 const st=useRef<Staircase|null>(null);if(!st.current)st.current=new Staircase({min:1,max:5,start:L0});
 const R=useRef({lvl:L0,trial:0,cur:null as Cur|null,lastEnd:-1e9,timers:[] as number[],dead:false});
 const pressRef=useRef<()=>void>(()=>{});
 useEffect(()=>{
  const S=R.current;
  const later=(f:()=>void,ms:number)=>{S.timers.push(window.setTimeout(f,ms));};
  const log=(c:Cur,respT:number|null,ok:boolean|null,valid:boolean,err:ErrorClass)=>onTrial({sessionId,moduleId:'gonogo',trial:S.trial+(c.kind?0:1),level:S.lvl,
   stimulus:{kind:c.kind,isi:c.isi,deadline:c.dl},correct:c.kind==='go'?'press':c.kind==='nogo'?'withhold':null,response:respT===null?null:'press',isCorrect:ok,
   onsetMs:c.onset,responseMs:respT,rtMs:respT===null||c.kind===null||!c.onset?null:respT-c.onset,valid,error:err});
  const finish=(respT:number|null)=>{const c=S.cur;if(!c)return;S.cur=null;S.lastEnd=stamp();S.timers.forEach(clearTimeout);S.timers=[];setStim(null);
   let ok:boolean|null=null,valid=true,err:ErrorClass='none';
   if(c.kind==='go'){if(respT===null){ok=false;err='omission';}else if(respT-c.onset<100){valid=false;err='anticipatory';}else ok=true;}
   else if(respT===null)ok=true;else{ok=false;err='commission';}
   log(c,respT,ok,valid,err);
   // staircase sees only valid, scored outcomes: omissions and anticipatory presses are not "errors" here
   if(adaptive&&valid&&err!=='omission'){const ch=st.current!.record(ok===true);if(ch){S.lvl=ch.to;onLevel(ch);}}
   schedule();};
  const schedule=()=>{if(S.dead)return;const isi=randInt(Math.random,1000,6000),kind:Kind=Math.random()<0.8?'go':'nogo';
   later(()=>{const c:Cur={kind,isi,dl:deadlineFor(S.lvl),onset:0};S.cur=c;S.trial++;setStim(kind);
    requestAnimationFrame(()=>{if(S.dead||S.cur!==c)return;c.onset=stamp();later(()=>finish(null),c.dl);});},isi);};
  pressRef.current=()=>{const t=stamp();if(S.dead||t-S.lastEnd<250)return;const c=S.cur;
   if(!c||c.onset===0){log({kind:null,isi:0,dl:0,onset:t},t,null,false,'anticipatory');S.lastEnd=t;return;}  // false start: nothing on screen
   finish(t);};
  const key=(e:KeyboardEvent)=>{if(e.code==='Space'&&!e.repeat){e.preventDefault();pressRef.current();}};
  document.addEventListener('keydown',key);schedule();
  return()=>{S.dead=true;S.timers.forEach(clearTimeout);document.removeEventListener('keydown',key);
   if(S.cur){const c=S.cur;S.cur=null;log(c,null,null,false,'interrupted');}};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 return(<div className="h-full flex flex-col items-center justify-center select-none">
  <div className="relative w-40 h-40 flex items-center justify-center">
   <span className="absolute text-muted text-3xl" style={{opacity:stim?0:1}}>+</span>
   {stim==='go'&&<div className="w-24 h-24 rounded-full bg-ok"/>}
   {stim==='nogo'&&<div className="w-24 h-24 rounded-full border-8 border-ok"/>}</div>
  <button className="mt-6 w-full max-w-sm min-h-24 rounded border border-line bg-surface text-lg" onPointerDown={()=>pressRef.current()}>RESPOND (Space)</button>
  <p className="text-xs text-muted mt-3">Solid circle: respond. Hollow ring: withhold.</p></div>);}
