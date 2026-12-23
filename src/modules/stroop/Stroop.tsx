import {useEffect,useRef,useState} from 'react';
import type {ErrorClass,ModuleViewProps} from '../../types';
import {stamp} from '../../engines/timing';import {Staircase} from '../../engines/staircase';
import {getPrefs} from '../../storage/prefs';import {BORDERS,onColor,validTheme} from '../../storage/theme';
import {cfgFor,COLORS,COLOR_KEY,HEX,initState,KEY_TO_COLOR,nextTrial,seeded,type Color,type Flank,type STrial} from './logic';
interface Cur{t:STrial;L:number;dl:number;onset:number}
const GRAY='#94A3B8';
const SYM:Record<Color,string>={red:'●',blue:'▲',green:'■',yellow:'◆'};
const INK=Object.fromEntries(COLORS.map((c,i)=>[c,`var(--stim-ink${i+1},${HEX[c]})`])) as Record<Color,string>;
const F=(label:(c:Color)=>string)=>(f:Flank,i:number)=><span key={i} className="text-2xl opacity-80" style={{color:f.ink?INK[f.ink]:GRAY}}>{COLORS.includes(f.t.toLowerCase() as Color)?label(f.t.toLowerCase() as Color).toUpperCase():f.t}</span>;
export function Stroop({sessionId,level,adaptive,onTrial,onLevel}:ModuleViewProps){
 const P=useRef(getPrefs()).current,TH=validTheme(P.theme)?P.theme:undefined,tags=!!TH?.borders,cb=P.colourBlind||tags;
 const label=(c:Color)=>(TH?.names??COLORS)[COLORS.indexOf(c)]!,line=(c:Color)=>BORDERS[COLORS.indexOf(c)]!;
 const inkHex=(c:Color)=>{const k=`ink${COLORS.indexOf(c)+1}` as 'ink1';return TH?.tasks?.stroop?.[k]??TH?.stim?.[k]??HEX[c];};
 const L0=Math.min(8,Math.max(1,level));
 const [tr,setTr]=useState<STrial|null>(null),[rule,setRule]=useState<'ink'|'word'|null>(null);
 const st=useRef<Staircase|null>(null);if(!st.current)st.current=new Staircase({min:1,max:8,start:L0});
 const R=useRef({s:initState(),rng:seeded((Math.random()*2**32)>>>0),trial:0,cur:null as Cur|null,timers:[] as number[],dead:false});
 const ansRef=useRef<(c:Color)=>void>(()=>{});
 useEffect(()=>{
  const S=R.current;
  const later=(f:()=>void,ms:number)=>{S.timers.push(window.setTimeout(f,ms));};
  const log=(c:Cur,resp:Color|null,rt:number|null,ok:boolean,err:ErrorClass,valid=true)=>onTrial({sessionId,moduleId:'stroop',trial:++S.trial,level:c.L,
   stimulus:{...c.t,window:c.dl,colourBlind:cb,inks:COLORS.map(inkHex),borders:tags},correct:c.t.answer,response:resp,isCorrect:valid?ok:null,onsetMs:c.onset,responseMs:rt===null?null:c.onset+rt,rtMs:rt,valid,error:err});
  const present=()=>{if(S.dead)return;const L=adaptive?st.current!.level:L0,{trial,state}=nextTrial(S.s,L,S.rng);S.s=state;
   const c:Cur={t:trial,L,dl:cfgFor(L).windowMs,onset:0};S.cur=c;setTr(trial);setRule(trial.rule);
   requestAnimationFrame(()=>{if(S.dead||S.cur!==c)return;c.onset=stamp();
    later(()=>{if(S.cur!==c)return;S.cur=null;log(c,null,null,false,'omission');setTr(null);if(adaptive){const ch=st.current!.record(false);if(ch)onLevel(ch);}later(present,400);},c.dl);});};
  ansRef.current=(col)=>{const t=stamp();const c=S.cur;if(!c||c.onset===0)return;S.cur=null;
   const rt=t-c.onset,ok=col===c.t.answer;log(c,col,rt,ok,ok?'none':'commission');setTr(null);
   if(adaptive){const ch=st.current!.record(ok);if(ch)onLevel(ch);}
   later(present,400);};
  const key=(e:KeyboardEvent)=>{const c=KEY_TO_COLOR[e.key.toLowerCase()];if(c&&!e.repeat)ansRef.current(c);};
  document.addEventListener('keydown',key);present();
  return()=>{S.dead=true;S.timers.forEach(clearTimeout);document.removeEventListener('keydown',key);
   if(S.cur){const c=S.cur;S.cur=null;log(c,null,null,false,'interrupted',false);}};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 return(<div data-task="stroop" className="h-full flex flex-col items-center justify-center gap-5 select-none">
  <div className="text-xs px-2 py-1 border border-line rounded num">{rule===null?'—':rule==='ink'?'MATCH INK COLOR':'MATCH WORD MEANING'}</div>
  <div className="h-24 flex items-center gap-3">{tr&&<>{tr.flank.slice(0,2).map(F(label))}
   <span className="text-5xl font-bold" style={{color:tr.ink?INK[tr.ink]:GRAY,textDecorationLine:tags&&tr.ink?'underline':'none',textDecorationStyle:tr.ink?line(tr.ink):undefined}}>{cb&&tr.ink?SYM[tr.ink]+' ':''}{tr.word?label(tr.word).toUpperCase():'XXXX'}</span>{tr.flank.slice(2).map(F(label))}</>}</div>
  <div className="grid grid-cols-4 gap-2 w-full max-w-md">{COLORS.map(c=><button key={c} style={{background:INK[c],color:onColor(inkHex(c)),border:tags?`4px ${line(c)} currentColor`:undefined}} className="min-h-16 rounded font-semibold text-sm" onPointerDown={()=>ansRef.current(c)}><span className="kbd">{COLOR_KEY[c]}<br/></span>{cb?SYM[c]+' ':''}{label(c)}</button>)}</div></div>);}
