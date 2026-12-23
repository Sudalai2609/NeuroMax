import {useEffect,useRef,useState} from 'react';
import type {ModuleViewProps} from '../../types';
import {actionOf,keyLabel} from '../../engines/keys';import {getPrefs} from '../../storage/prefs';
import {stamp} from '../../engines/timing';import {Adaptive} from '../../engines/adaptive';
import {cfgFor,generateTrial,TF_LABEL,type Grid,type RotTrial} from './logic';
const Mini=({g,px}:{g:Grid;px:number})=>(<div className="grid border border-line" style={{gridTemplateColumns:`repeat(${g.length},${px}px)`}}>
 {g.flatMap((r,y)=>r.map((c,x)=><div key={`${y}-${x}`} style={{width:px,height:px,background:c?'var(--stim-shape,rgb(var(--accent)))':undefined}} className={c?'':'bg-surface'}/>))}</div>);
interface Cur{t:RotTrial;L:number;onset:number}
export function Rotation({sessionId,level,adaptive,onTrial,onLevel}:ModuleViewProps){
 const L0=Math.min(12,Math.max(1,level));
 const [phase,setPhase]=useState<'encode'|'answer'|'fb'>('encode'),[view,setView]=useState<RotTrial|null>(null),[sel,setSel]=useState<number|null>(null);
 const st=useRef<Adaptive|null>(null);if(!st.current)st.current=new Adaptive(L0,12);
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
   if(adaptive){const ch=st.current!.record({ok,rt:t-c.onset});if(ch)onLevel(ch);}
   later(next,450+getPrefs().pauseMs);};
  const key=(e:KeyboardEvent)=>{const n=Number(actionOf('choice',e.key));if(n&&!e.repeat)chooseRef.current(n-1);};
  document.addEventListener('keydown',key);next();
  return()=>{S.dead=true;S.timers.forEach(clearTimeout);document.removeEventListener('keydown',key);
   if(S.cur){const c=S.cur;S.cur=null;onTrial({sessionId,moduleId:'rotation',trial:++S.trial,level:c.L,stimulus:stim(c),correct:c.t.answer,response:null,isCorrect:null,onsetMs:c.onset,responseMs:null,rtMs:null,valid:false,error:'interrupted'});}};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 return(<div data-task="rotation" className="h-full flex flex-col items-center justify-center gap-4 select-none">
  {view&&<div className="text-sm">{TF_LABEL[view.tf]}</div>}
  {view&&phase==='encode'&&<Mini g={view.original} px={Math.floor(260/view.size)}/>}
  {view&&phase!=='encode'&&<div className="grid resp grid-cols-2 gap-3">{view.choices.map((g,i)=>{
   const fb=phase==='fb'?(i===view.answer?'border-ok':sel===i?'border-err':'border-line'):'border-line';
   return<button key={i} className={`p-2 rounded border-2 flex flex-col items-center gap-1 ${fb}`} onPointerDown={()=>chooseRef.current(i)} onClick={ev=>{if(ev.detail===0)chooseRef.current(i);}} data-testid={`rotation-choice-${i+1}`} aria-label={`Choice ${i+1}: rows ${g.map(r=>r.map(c=>c?1:0).join("")).join(" ")}`}><Mini g={g} px={Math.floor(110/view.size)}/><span className="text-xs text-muted">{keyLabel(`choice.${i+1}`)}</span></button>;})}</div>}</div>);}
