import {useEffect,useRef,useState} from 'react';
import type {ModuleViewProps} from '../../types';
import {actionOf,keyLabel} from '../../engines/keys';import {getPrefs} from '../../storage/prefs';
import {stamp} from '../../engines/timing';import {Adaptive} from '../../engines/adaptive';import {tagStructure} from '../../storage/seen';
import {ATTRS,generatePuzzle,ruleText,type RavenPuzzle} from './logic';import {Tile} from './Tile';
interface Cur{tag:string;p:RavenPuzzle;L:number;onset:number}
export function Raven({sessionId,level,adaptive,onTrial,onLevel}:ModuleViewProps){
 const L0=Math.min(8,Math.max(1,level));
 const [p,setP]=useState<RavenPuzzle|null>(null),[sel,setSel]=useState<number|null>(null);
 const st=useRef<Adaptive|null>(null);if(!st.current)st.current=new Adaptive(L0,8,4,1);
 const R=useRef({trial:0,cur:null as Cur|null,timers:[] as number[],dead:false});
 const chooseRef=useRef<(i:number)=>void>(()=>{}),nextRef=useRef<()=>void>(()=>{});
 useEffect(()=>{
  const S=R.current;
  const later=(f:()=>void,ms:number)=>{S.timers.push(window.setTimeout(f,ms));};
  const stim=(c:Cur)=>({seed:c.p.seed,level:c.L,structure:c.tag,grid:c.p.grid.map((r,y)=>r.map((x,i)=>y===2&&i===2?null:x)),choices:c.p.choices});
  const next=()=>{if(S.dead)return;S.timers.forEach(clearTimeout);S.timers=[];
   const L=adaptive?st.current!.level:L0,pz=generatePuzzle(L,(Math.random()*2**32)>>>0),c:Cur={p:pz,L,onset:0,tag:tagStructure('R'+ATTRS.map(a=>JSON.stringify(pz.rules[a])).join(''))};
   S.cur=c;setP(pz);setSel(null);requestAnimationFrame(()=>{if(!S.dead&&S.cur===c)c.onset=stamp();});};
  chooseRef.current=(i)=>{const t=stamp(),c=S.cur;if(!c||c.onset===0)return;S.cur=null;const ok=i===c.p.answer;
   onTrial({sessionId,moduleId:'raven',trial:++S.trial,level:c.L,stimulus:stim(c),correct:c.p.answer,response:i,isCorrect:ok,onsetMs:c.onset,responseMs:t,rtMs:t-c.onset,valid:true,error:ok?'none':'wrong'});
   setSel(i);if(adaptive){const ch=st.current!.record({ok,rt:t-c.onset});if(ch)onLevel(ch);}later(next,6000+getPrefs().pauseMs);};
  nextRef.current=()=>{if(S.cur===null){S.timers.forEach(clearTimeout);later(next,getPrefs().pauseMs);}};
  const key=(e:KeyboardEvent)=>{const n=Number(actionOf('choice',e.key));if(n&&!e.repeat)chooseRef.current(n-1);};
  document.addEventListener('keydown',key);next();
  return()=>{S.dead=true;S.timers.forEach(clearTimeout);document.removeEventListener('keydown',key);
   if(S.cur){const c=S.cur;S.cur=null;onTrial({sessionId,moduleId:'raven',trial:++S.trial,level:c.L,stimulus:stim(c),correct:c.p.answer,response:null,isCorrect:null,onsetMs:c.onset,responseMs:null,rtMs:null,valid:false,error:'interrupted'});}};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 const fb=sel!==null&&p!==null;
 return(<div className="h-full overflow-y-auto flex flex-col items-center gap-3 select-none">{p&&<>
  <div className="grid grid-cols-3 gap-1">{p.grid.flatMap((r,y)=>r.map((c,x)=><Tile key={`${y}${x}`} cell={y===2&&x===2?null:c} size={78}/>))}</div>
  <div className="grid resp grid-cols-4 gap-2">{p.choices.map((c,i)=><button key={i} className={`p-1 rounded border-2 ${fb?(i===p.answer?'border-ok':sel===i?'border-err':'border-line'):'border-line'}`} onPointerDown={()=>chooseRef.current(i)} onClick={ev=>{if(ev.detail===0)chooseRef.current(i);}} data-testid={`raven-choice-${i+1}`}><Tile cell={c} size={p.level>=7?56:64}/><div className="text-xs text-muted">{keyLabel(`choice.${i+1}`)}</div></button>)}</div>
  {fb&&<div className="text-xs text-muted max-w-sm"><div className="text-fg">{sel===p.answer?'Correct.':'Incorrect.'} Rule{p.level>1?'s':''}:</div>
   {ATTRS.filter(a=>p.rules[a].kind!=='const').map(a=><div key={a}>{ruleText(a,p.rules[a])}</div>)}<div>Other attributes stay constant.</div>
   <button className="mt-2 min-h-11 px-3 rounded border border-line text-fg" onClick={()=>nextRef.current()}>Next</button></div>}</>}</div>);}
