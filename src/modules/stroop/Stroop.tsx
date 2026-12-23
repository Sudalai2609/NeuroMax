import {useEffect,useRef,useState} from 'react';
import type {ErrorClass,ModuleViewProps} from '../../types';
import {actionOf,keyLabel} from '../../engines/keys';
import {stamp} from '../../engines/timing';import {Adaptive} from '../../engines/adaptive';
import {getPrefs} from '../../storage/prefs';import {onColor,paletteOf} from '../../storage/themes';
import {cfgFor,COLORS,HEX,initState,nextTrial,seeded,type Color,type Flank,type STrial} from './logic';
interface Cur{t:STrial;L:number;dl:number;onset:number}
const GRAY='#94A3B8';
const SYM:Record<Color,string>={red:'●',blue:'▲',green:'■',yellow:'◆'};
const INK=Object.fromEntries(COLORS.map((c,i)=>[c,`var(--stim-ink${i+1},${HEX[c]})`])) as Record<Color,string>;
const LINE:Record<Color,'solid'|'dashed'|'dotted'|'double'>={red:'solid',blue:'dashed',green:'dotted',yellow:'double'};
const F=(f:Flank,i:number)=><span key={i} className="text-2xl opacity-80" style={{color:f.ink?INK[f.ink]:GRAY}}>{f.t}</span>;
export function Stroop({sessionId,level,adaptive,onTrial,onLevel}:ModuleViewProps){
 const P=useRef(getPrefs()).current,tags=P.lineTags===true,cb=P.colourBlind||tags,inks=paletteOf(P.palette);
 const L0=Math.min(12,Math.max(1,level));
 const [tr,setTr]=useState<STrial|null>(null),[rule,setRule]=useState<'ink'|'word'|null>(null);
 const st=useRef<Adaptive|null>(null);if(!st.current)st.current=new Adaptive(L0,12,16,8);
 const R=useRef({s:initState(),rng:seeded((Math.random()*2**32)>>>0),trial:0,cur:null as Cur|null,timers:[] as number[],dead:false});
 const ansRef=useRef<(c:Color)=>void>(()=>{});
 useEffect(()=>{
  const S=R.current;
  const later=(f:()=>void,ms:number)=>{S.timers.push(window.setTimeout(f,ms));};
  const log=(c:Cur,resp:Color|null,rt:number|null,ok:boolean,err:ErrorClass,valid=true)=>onTrial({sessionId,moduleId:'stroop',trial:++S.trial,level:c.L,
   stimulus:{...c.t,window:c.dl,colourBlind:cb,palette:P.palette,lineTags:tags},correct:c.t.answer,response:resp,isCorrect:valid?ok:null,onsetMs:c.onset,responseMs:rt===null?null:c.onset+rt,rtMs:rt,valid,error:err});
  const present=()=>{if(S.dead)return;const L=adaptive?st.current!.level:L0,{trial,state}=nextTrial(S.s,L,S.rng);S.s=state;
   const c:Cur={t:trial,L,dl:cfgFor(L).windowMs,onset:0};S.cur=c;setTr(trial);setRule(trial.rule);
   requestAnimationFrame(()=>{if(S.dead||S.cur!==c)return;c.onset=stamp();
    later(()=>{if(S.cur!==c)return;S.cur=null;log(c,null,null,false,'omission');setTr(null);if(adaptive){const ch=st.current!.record({lapse:true});if(ch)onLevel(ch);}later(present,400+P.pauseMs);},c.dl);});};
  ansRef.current=(col)=>{const t=stamp();const c=S.cur;if(!c||c.onset===0)return;S.cur=null;
   const rt=t-c.onset,ok=col===c.t.answer;log(c,col,rt,ok,ok?'none':'commission');setTr(null);
   if(adaptive){const ch=st.current!.record({ok,rt,commission:!ok});if(ch)onLevel(ch);}
   later(present,400+P.pauseMs);};
  const key=(e:KeyboardEvent)=>{const c=actionOf('stroop',e.key) as Color|null;if(c&&!e.repeat)ansRef.current(c);};
  document.addEventListener('keydown',key);present();
  return()=>{S.dead=true;S.timers.forEach(clearTimeout);document.removeEventListener('keydown',key);
   if(S.cur){const c=S.cur;S.cur=null;log(c,null,null,false,'interrupted',false);}};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 return(<div data-task="stroop" className="h-full flex flex-col items-center justify-center gap-5 select-none">
  <div className="text-xs px-2 py-1 border border-line rounded num">{rule===null?'—':rule==='ink'?'MATCH INK COLOR':'MATCH WORD MEANING'}</div>
  <div className="min-h-24 flex flex-wrap justify-center items-center gap-2">{tr&&<>{tr.flank.slice(0,tr.flank.length/2).map(F)}
   <span className="text-5xl font-bold" role="img" aria-label={`Stimulus word ${tr.word??"none"}, ink ${tr.ink??"gray"}, flankers ${tr.flank.join(" ")}`} style={{color:tr.ink?INK[tr.ink]:GRAY,textDecorationLine:tags&&tr.ink?'underline':'none',textDecorationStyle:tr.ink?LINE[tr.ink]:undefined}}>{cb&&tr.ink?SYM[tr.ink]+' ':''}{tr.word?tr.word.toUpperCase():'XXXX'}</span>{tr.flank.slice(tr.flank.length/2).map(F)}</>}</div>
  <div className="grid resp grid-cols-4 gap-2 w-full max-w-md">{COLORS.map(c=><button key={c} style={{background:INK[c],color:onColor(inks[COLORS.indexOf(c)]!),border:tags?`4px ${LINE[c]} currentColor`:undefined}} className="min-h-16 rounded font-semibold text-sm" onPointerDown={()=>ansRef.current(c)} onClick={ev=>{if(ev.detail===0)ansRef.current(c);}} data-testid={`stroop-${c}`}><span className="kbd">{keyLabel(`stroop.${c}`)}<br/></span>{cb?SYM[c]+' ':''}{c}</button>)}</div></div>);}
