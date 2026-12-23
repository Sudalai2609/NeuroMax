import {useEffect,useRef,useState} from 'react';
import type {ModuleViewProps} from '../../types';
import {stamp} from '../../engines/timing';import {Staircase} from '../../engines/staircase';
import {cfgFor,generateTrial,TF_LABEL,type Grid,type RotTrial} from './logic';
const Mini=({g,px}:{g:Grid;px:number})=>(<div className="grid border border-line" style={{gridTemplateColumns:`repeat(${g.length},${px}px)`}}>
 {g.flatMap((r,y)=>r.map((c,x)=><div key={`${y}-${x}`} style={{width:px,height:px,...(c?{background:'var(--stim-shape,rgb(var(--accent)))',boxShadow:'inset 0 0 0 1px var(--stim-stroke,transparent)'}:{})}} className={c?'':'bg-surface'}/>))}</div>);
interface Cur{t:RotTrial;L:number;onset:number}
export function Rotation({sessionId,level,adaptive,onTrial,onLevel}:ModuleViewProps){
 const L0=Math.min(8,Math.max(1,level));
 const [phase,setPhase]=useState<'encode'|'answer'|'fb'>('encode'),[view,setView]=useState<RotTrial|null>(null),[sel,setSel]=useState<number|null>(null);
 const st=useRef<Staircase|null>(null);if(!st.current)st.current=new Staircase({min:1,max:8,start:L0});
 const R=useRef({trial:0,cur:null as Cur|null,timers:[] as number[],dead:false});
 const chooseRef=useRef<(i:number)=>void>(()=>{});
 useEffect(()=>{
  const S=R.current;
  const later=(f:()=>void,ms:number)=>{S.timers.push(window.setTimeout(f,ms));};
  const next=()=>{if(S.dead)return;const L=adaptive?st.current!.level:L0,t=generateTrial(L,(Math.random()*2**32)>>>0),c:Cur={t,L,onset:0};
   S.cur=c;setView(t);setSel(null);setPhase('encode');
   later(()=>{if(S.dead)return;setPhase('answer');requestAnimationFrame(()=>{if(!S.dead&&S.cur===c)c.onset=stamp();});},cfgFor(L).encodeMs);};
  const stim=(c:Cur)=>({seed:c.t.seed,size:c.t.size,tf:c.t.tf,original:c.t.original,choices:c.t.choices});
  chooseRef.current=(i)=>{const t=stamp();const c=S.cur;if(!c||c.onset===0)return;S.cur=null;   // double taps fall through here
   const ok=i===c.t.answer;
   onTrial({sessionId,moduleId:'rotation',trial:++S.trial,level:c.L,stimulus:stim(c),correct:c.t.answer,response:i,isCorrect:ok,onsetMs:c.onset,responseMs:t,rtMs:t-c.onset,valid:true,error:ok?'none':'wrong'});
   setSel(i);setPhase('fb');
   if(adaptive){const ch=st.current!.record(ok);if(ch)onLevel(ch);}
   later(next,450);};
  const key=(e:KeyboardEvent)=>{const n=Number(e.key);if(n>=1&&n<=4&&!e.repeat)chooseRef.current(n-1);};
  document.addEventListener('keydown',key);next();
  return()=>{S.dead=true;S.timers.forEach(clearTimeout);document.removeEventListener('keydown',key);
   if(S.cur){const c=S.cur;S.cur=null;onTrial({sessionId,moduleId:'rotation',trial:++S.trial,level:c.L,stimulus:stim(c),correct:c.t.answer,response:null,isCorrect:null,onsetMs:c.onset,responseMs:null,rtMs:null,valid:false,error:'interrupted'});}};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 return(<div data-task="rotation" className="h-full flex flex-col items-center justify-center gap-4 select-none">
  {view&&<div className="text-sm">{TF_LABEL[view.tf]}</div>}
  {view&&phase==='encode'&&<Mini g={view.original} px={Math.floor(260/view.size)}/>}
  {view&&phase!=='encode'&&<div className="grid grid-cols-2 gap-3">{view.choices.map((g,i)=>{
   const fb=phase==='fb'?(i===view.answer?'border-ok':sel===i?'border-err':'border-line'):'border-line';
   return<button key={i} className={`p-2 rounded border-2 flex flex-col items-center gap-1 ${fb}`} onPointerDown={()=>chooseRef.current(i)}><Mini g={g} px={Math.floor(110/view.size)}/><span className="text-xs text-muted">{i+1}</span></button>;})}</div>}</div>);}
