import {useEffect,useRef,useState} from 'react';
import type {ErrorClass,ModuleViewProps} from '../../types';
import {actionOf,keyLabel} from '../../engines/keys';import {getPrefs} from '../../storage/prefs';
import {stamp} from '../../engines/timing';
import {generateBlock,LETTER_SETS,nextLevel,scoreBlock,type Expect,type NTrial} from './logic';
const speechOk=typeof speechSynthesis!=='undefined';
// Speech onset latency is not deterministic; RT here is measured from the visual onset and is secondary to accuracy.
const speak=(l:string)=>{if(!speechOk)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(l);const p=getPrefs();u.rate=p.rate;const v=speechSynthesis.getVoices().find(x=>x.voiceURI===p.voice);if(v){u.voice=v;u.lang=v.lang;}speechSynthesis.speak(u);}catch{/* ignore */}};
const pc=(x:number)=>`${Math.round(x*100)}%`;
interface Cur{t:NTrial;onset:number;resp:Expect|null;rt:number|null}
const BTN:[Expect,string,string][]=[['visual','Visual match','V'],['audio','Audio match','A'],['both','Both','B'],['neither','Neither','N']];
export function NBack({sessionId,level,adaptive,onTrial,onLevel}:ModuleViewProps){
 const [lit,setLit]=useState<number|null>(null),[txt,setTxt]=useState(''),[msg,setMsg]=useState(''),[,tick]=useState(0);
 const R=useRef({n:level,block:[] as NTrial[],i:0,resp:[] as (Expect|null)[],trial:0,blockNo:0,prev:null as number|null,cur:null as Cur|null,timers:[] as number[],dead:false});
 const answer=(e:Expect)=>{const t=stamp();const c=R.current.cur;if(!c||c.resp!==null||c.onset===0)return;c.resp=e;c.rt=t-c.onset;tick(x=>x+1);};
 useEffect(()=>{
  const S=R.current;
  const later=(f:()=>void,ms:number)=>{S.timers.push(window.setTimeout(f,ms));};
  const rec=(c:Cur,valid:boolean,err:ErrorClass)=>{const scored=c.t.expect!==null&&valid;
   onTrial({sessionId,moduleId:'nback',trial:++S.trial,level:S.n,stimulus:{pos:c.t.pos,letter:c.t.letter,block:S.blockNo,idx:S.i,spoken:speechOk,letterSet:getPrefs().letterSet,rate:getPrefs().rate},correct:c.t.expect,response:c.resp,
    isCorrect:scored?c.resp===c.t.expect:null,onsetMs:c.onset,responseMs:c.rt===null?null:c.onset+c.rt,rtMs:c.rt,valid,error:err});};
  const startBlock=()=>{S.blockNo++;S.block=generateBlock(S.n,(Math.random()*2**32)>>>0,LETTER_SETS[getPrefs().letterSet]);S.i=0;S.resp=[];};
  const endBlock=()=>{const sc=scoreBlock(S.block,S.resp),nl=adaptive?nextLevel(S.n,sc.combined,S.prev):S.n;S.prev=nl===S.n?sc.combined:null;
   setMsg(`Block ${S.blockNo}: combined ${pc(sc.combined)} · visual ${pc(sc.visual)} · audio ${pc(sc.audio)} · next N=${nl}`);
   if(nl!==S.n){onLevel({atTrial:S.trial,from:S.n,to:nl,reason:`two blocks agree, latest accuracy ${pc(sc.combined)}`});S.n=nl;}
   startBlock();begin();};
  const finish=()=>{const c=S.cur;if(!c)return;S.cur=null;
   rec(c,true,c.t.expect===null||c.resp===c.t.expect?'none':c.resp===null?'omission':'wrong');S.resp.push(c.resp);S.i++;const g=getPrefs().pauseMs;if(g)later(begin,g);else begin();};
  const begin=()=>{if(S.dead)return;if(S.i>=S.block.length){endBlock();return;}
   const t=S.block[S.i]!,c:Cur={t,onset:0,resp:null,rt:null};S.cur=c;
   setLit(t.pos);setTxt(speechOk?'':t.letter);speak(t.letter);
   requestAnimationFrame(()=>{if(!S.dead&&S.cur===c)c.onset=stamp();});
   later(()=>{setLit(null);setTxt('');},500);later(finish,3000);};
  const key=(e:KeyboardEvent)=>{if(e.repeat)return;const m=actionOf('nback',e.key) as Expect|null;if(m)answer(m);};
  document.addEventListener('keydown',key);startBlock();begin();
  return()=>{S.dead=true;S.timers.forEach(clearTimeout);document.removeEventListener('keydown',key);
   if(speechOk)try{speechSynthesis.cancel();}catch{/* ignore */}
   if(S.cur){const c=S.cur;S.cur=null;rec(c,false,'interrupted');}};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 const sel=R.current.cur?.resp??null;
 return(<div data-task="nback" className="h-full flex flex-col items-center justify-center gap-4 select-none">
  <div className="text-xs text-muted num live">N = {R.current.n}</div>
  <div className="grid grid-cols-3 gap-1">{Array.from({length:9},(_,i)=><div key={i} data-stimulus={lit===i?`position ${i+1}, letter ${R.current.cur?.t.letter}`:undefined} role={lit===i?'img':undefined} aria-label={lit===i?`Square ${i+1} lit`:undefined} className={`w-16 h-16 sm:w-20 sm:h-20 rounded-sm border border-line flex items-center justify-center text-2xl ${lit===i?'text-bg':'bg-surface'}`} style={lit===i?{background:'var(--stim-cell,rgb(var(--accent)))'}:undefined}>{lit===i?txt:''}</div>)}</div>
  <div className="grid resp grid-cols-2 gap-2 w-full max-w-sm">{BTN.map(([e,l])=><button key={e} className={`min-h-14 rounded border text-sm ${sel===e?'border-accent text-accent':'border-line'}`} onPointerDown={()=>answer(e)} onClick={ev=>{if(ev.detail===0)answer(e);}} data-testid={`nback-${e}`} aria-pressed={sel===e}>{l} <span className="kbd text-muted">({keyLabel(`nback.${e}`)})</span></button>)}</div>
  <p className="text-xs text-muted text-center min-h-8 num live">{msg||'Respond to each trial: does the square and/or letter match N trials back?'}</p>
  {!speechOk&&<p className="text-xs text-err">Speech synthesis unavailable: letters are shown visually.</p>}</div>);}
