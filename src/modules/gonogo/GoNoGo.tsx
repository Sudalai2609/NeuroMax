import {useEffect,useRef,useState} from 'react';
import type {ErrorClass,ModuleViewProps} from '../../types';
import {median,stamp} from '../../engines/timing';import {randInt} from '../../utilities/rng';
/** Response deadline per level. */
export const deadlineFor=(l:number)=>[1100,1000,900,800,700,620,550,500][l-1]!;
type Kind='go'|'nogo';
interface Cur{kind:Kind|null;isi:number;dl:number;onset:number}
export function GoNoGo({sessionId,level,adaptive,onTrial,onLevel}:ModuleViewProps){
 const L0=Math.min(8,Math.max(1,level));
 const [stim,setStim]=useState<Kind|null>(null);
 const R=useRef({lvl:L0,trial:0,cur:null as Cur|null,lastEnd:-1e9,timers:[] as number[],dead:false,win:[] as {ok:boolean;rt:number|null}[],fs:0});
 const pressRef=useRef<()=>void>(()=>{});
 useEffect(()=>{
  const S=R.current;
  const later=(f:()=>void,ms:number)=>{S.timers.push(window.setTimeout(f,ms));};
  const log=(c:Cur,respT:number|null,ok:boolean|null,valid:boolean,err:ErrorClass)=>onTrial({sessionId,moduleId:'gonogo',trial:S.trial+(c.kind?0:1),level:S.lvl,
   stimulus:{kind:c.kind,isi:c.isi,deadline:c.dl},correct:c.kind==='go'?'press':c.kind==='nogo'?'withhold':null,response:respT===null?null:'press',isCorrect:ok,
   onsetMs:c.onset,responseMs:respT,rtMs:respT===null||c.kind===null||!c.onset?null:respT-c.onset,valid,error:err});
  /** Every 12 valid outcomes: step up only if accuracy>=90%, median Go RT<=55% of the deadline and <3 false starts;
   * step down if accuracy<70% or median RT>85% of the deadline. One level at a time; omissions are excluded. */
  const evalWin=()=>{const w=S.win,fs=S.fs;S.win=[];S.fs=0;const acc=w.filter(x=>x.ok).length/w.length,m=median(w.filter(x=>x.rt!==null).map(x=>x.rt as number)),dl=deadlineFor(S.lvl);
   let to=S.lvl,why='';const a=Math.round(acc*100),r=m===null?'n/a':`${Math.round(m)} ms`;
   if(acc>=0.9&&m!==null&&m<=0.55*dl&&fs<3&&S.lvl<8){to=S.lvl+1;why=`accuracy ${a}%, median RT ${r}, ${fs} false starts`;}
   else if((acc<0.7||(m!==null&&m>0.85*dl))&&S.lvl>1){to=S.lvl-1;why=`accuracy ${a}%, median RT ${r}`;}
   if(to!==S.lvl){const ch={atTrial:S.trial,from:S.lvl,to,reason:why};S.lvl=to;onLevel(ch);}};
  const finish=(respT:number|null)=>{const c=S.cur;if(!c)return;S.cur=null;S.lastEnd=stamp();S.timers.forEach(clearTimeout);S.timers=[];setStim(null);
   let ok:boolean|null=null,valid=true,err:ErrorClass='none';
   if(c.kind==='go'){if(respT===null){ok=false;err='omission';}else if(respT-c.onset<100){valid=false;err='anticipatory';}else ok=true;}
   else if(respT===null)ok=true;else{ok=false;err='commission';}
   log(c,respT,ok,valid,err);
   // staircase sees only valid, scored outcomes: omissions and anticipatory presses are not "errors" here
   if(err==='anticipatory')S.fs++;
   if(adaptive&&valid&&err!=='omission'){S.win.push({ok:ok===true,rt:c.kind==='go'&&respT!==null?respT-c.onset:null});if(S.win.length>=12)evalWin();}
   schedule();};
  const schedule=()=>{if(S.dead)return;const isi=randInt(Math.random,1000,6000),kind:Kind=Math.random()<0.8?'go':'nogo';
   later(()=>{const c:Cur={kind,isi,dl:deadlineFor(S.lvl),onset:0};S.cur=c;S.trial++;setStim(kind);
    requestAnimationFrame(()=>{if(S.dead||S.cur!==c)return;c.onset=stamp();later(()=>finish(null),c.dl);});},isi);};
  pressRef.current=()=>{const t=stamp();if(S.dead||t-S.lastEnd<250)return;const c=S.cur;
   if(!c||c.onset===0){log({kind:null,isi:0,dl:0,onset:t},t,null,false,'anticipatory');S.lastEnd=t;S.fs++;return;}  // false start: nothing on screen
   finish(t);};
  const key=(e:KeyboardEvent)=>{if(e.code==='Space'&&!e.repeat){e.preventDefault();pressRef.current();}};
  document.addEventListener('keydown',key);schedule();
  return()=>{S.dead=true;S.timers.forEach(clearTimeout);document.removeEventListener('keydown',key);
   if(S.cur){const c=S.cur;S.cur=null;log(c,null,null,false,'interrupted');}};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 return(<div data-task="gonogo" className="h-full flex flex-col items-center justify-center select-none">
  <div className="relative w-40 h-40 flex items-center justify-center">
   <span className="absolute text-muted text-3xl" style={{opacity:stim?0:1}}>+</span>
   {stim==='go'&&<div className="w-24 h-24 rounded-full" style={{background:'var(--stim-go,#34D399)'}}/>}
   {stim==='nogo'&&<div className="w-24 h-24 rounded-full border-8" style={{borderColor:'var(--stim-go,#34D399)'}}/>}</div>
  <button className="btn mt-6 w-full max-w-sm text-lg" style={{minHeight:96}} onPointerDown={()=>pressRef.current()}>RESPOND<span className="kbd"> (Space)</span></button>
  <p className="text-xs text-muted mt-3">Solid circle: respond. Hollow ring: withhold.</p></div>);}
