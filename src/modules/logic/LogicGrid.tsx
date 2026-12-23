import {useEffect,useRef,useState} from 'react';
import type {ModuleViewProps} from '../../types';
import {getPrefs} from '../../storage/prefs';
import {stamp} from '../../engines/timing';import {Adaptive} from '../../engines/adaptive';import {tagStructure} from '../../storage/seen';
import {clueText,explain,generatePuzzle,type Puzzle} from './logic';
interface Cur{tag:string;p:Puzzle;L:number;onset:number;errors:number;marks:number[][][];pend:Map<string,number>}
const SYM=['','✗','✓'];
/** Every category against every other; anchor pairs come first, so indices 0..cats-2 are the ones needed to finish. */
const pairs=(n:number)=>Array.from({length:n},(_,a)=>Array.from({length:n-a-1},(_,k)=>[a,a+k+1] as [number,number])).flat();
const same=(p:Puzzle,q:number,i:number,j:number)=>{const [a,b]=pairs(p.cats)[q]!;return p.solution[a]![i]===p.solution[b]![j];};
export function Logic({sessionId,level,adaptive,onTrial,onLevel}:ModuleViewProps){
 const L0=Math.min(8,Math.max(1,level));
 const [p,setP]=useState<Puzzle|null>(null),[done,setDone]=useState(false),[errs,setErrs]=useState(0),[,tick]=useState(0);
 const st=useRef<Adaptive|null>(null);if(!st.current)st.current=new Adaptive(L0,8,3,1);
 const R=useRef({trial:0,cur:null as Cur|null,dead:false,wait:0});
 const markRef=useRef<(c:number,i:number,j:number)=>void>(()=>{}),nextRef=useRef<()=>void>(()=>{});
 useEffect(()=>{
  const S=R.current;
  const rec=(c:Cur,valid:boolean,t:number|null)=>{const ok=c.errors===0;
   onTrial({sessionId,moduleId:'logic',trial:++S.trial,level:c.L,stimulus:{structure:c.tag,seed:c.p.seed,n:c.p.n,cats:c.p.cats,clues:c.p.clues.length},correct:c.p.solution,response:{errors:c.errors,marks:c.marks},
    isCorrect:valid?ok:null,onsetMs:c.onset,responseMs:t,rtMs:t===null?null:t-c.onset,valid,error:!valid?'interrupted':ok?'none':'wrong'});};
  const next=()=>{if(S.dead)return;const L=adaptive?st.current!.level:L0;let pz:Puzzle|null=null;
   for(let k=0;k<3&&!pz;k++){try{pz=generatePuzzle(L,(Math.random()*2**32)>>>0);}catch{pz=null;}}
   if(!pz)return;
   const c:Cur={tag:tagStructure(`L${pz.n}x${pz.cats}:`+pz.clues.map(x=>x.t+Object.values(x).slice(1).map(r=>(r as {c:number}).c).join('')).sort().join()),p:pz,L,onset:0,errors:0,pend:new Map<string,number>(),marks:Array.from({length:pairs(pz.cats).length},()=>Array.from({length:pz!.n},()=>Array<number>(pz!.n).fill(0)))};
   S.cur=c;setP(pz);setDone(false);setErrs(0);requestAnimationFrame(()=>{if(!S.dead&&S.cur===c)c.onset=stamp();});};
  markRef.current=(ci,i,j)=>{const t=stamp(),c=S.cur;if(!c||c.onset===0)return;
   const row=c.marks[ci]![i]!,nv=(row[j]!+1)%3,truth=same(c.p,ci,i,j),key=`${ci}.${i}.${j}`;
   const old=c.pend.get(key);if(old!==undefined){clearTimeout(old);c.pend.delete(key);}
   row[j]=nv;tick(x=>x+1);
   // cycling goes blank -> X -> check, so a wrong mark only counts as an error if it stays (>1.2 s) or is still on the grid at completion
   if((nv===2&&!truth)||(nv===1&&truth))c.pend.set(key,window.setTimeout(()=>{c.pend.delete(key);if(S.cur===c&&row[j]===nv){c.errors++;setErrs(c.errors);}},1200));
   let all=true;for(let q=0;q<c.p.cats-1;q++)for(let a=0;a<c.p.n;a++)for(let b=0;b<c.p.n;b++)if(same(c.p,q,a,b)&&c.marks[q]![a]![b]!==2)all=false;
   if(all){S.cur=null;c.pend.forEach(id=>clearTimeout(id));c.pend.clear();
    c.marks.forEach((g,q)=>g.forEach((r,a)=>r.forEach((m,b)=>{if((m===2&&!same(c.p,q,a,b))||(m===1&&same(c.p,q,a,b)))c.errors++;})));
    setErrs(c.errors);rec(c,true,t);setDone(true);if(adaptive){const ch=st.current!.record({ok:c.errors===0,rt:t-c.onset});if(ch)onLevel(ch);}}};
  nextRef.current=()=>{if(S.cur===null&&!S.wait)S.wait=window.setTimeout(()=>{S.wait=0;next();},getPrefs().pauseMs);};
  next();
  return()=>{S.dead=true;clearTimeout(S.wait);if(S.cur){const c=S.cur;S.cur=null;rec(c,false,null);}};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 const cur=R.current.cur;
 return(<div className="h-full overflow-y-auto text-sm">{p&&<div className="grid md:grid-cols-2 gap-4">
  <div><div className="text-xs text-muted mb-1">Tap a cell: ✗ (not paired) → ✓ (paired) → clear. <span className="live">Errors: <span className="num">{errs}</span></span></div>
   {pairs(p.cats).map(([a,b],q)=><div key={q} className="overflow-x-auto"><table className="mb-3 border-collapse"><thead><tr><th className="text-left text-xs text-muted pr-2">{p.catNames[a]} / {p.catNames[b]}</th>{p.names[b]!.map(nm=><th key={nm} className="text-xs font-normal px-1">{nm}</th>)}</tr></thead>
    <tbody>{p.names[a]!.map((who,i)=><tr key={who}><td className="pr-2 text-xs">{who}</td>{p.names[b]!.map((_,j)=>{const m=cur?cur.marks[q]![i]![j]!:(done?(same(p,q,i,j)?2:0):0);
     return<td key={j}><button className={`w-10 h-10 border border-line ${m===2?'text-accent':'text-muted'}`} onPointerDown={()=>markRef.current(q,i,j)} onClick={ev=>{if(ev.detail===0)markRef.current(q,i,j);}} data-testid={`logic-mark-${q}-${i}-${j}`} aria-label={`Grid ${q+1}, row ${i+1}, column ${j+1}: ${SYM[m]||"blank"}`}>{SYM[m]}</button></td>;})}</tr>)}</tbody></table></div>)}</div>
  <div><div className="text-xs text-muted mb-1">Clues</div><ol className="list-decimal pl-5 space-y-1">{p.clues.map((cl,i)=><li key={i}>{clueText(p,cl)}</li>)}</ol>
   {done&&<div className="mt-3 border-t border-line pt-2"><div>Solved with {errs} error{errs===1?'':'s'}. Solution:</div>{explain(p).map(l=><div key={l} className="text-muted">{l}</div>)}
    <p className="text-xs text-muted mt-1">Verified: these clues admit exactly one solution, reachable by elimination without guessing.</p>
    <button className="mt-2 min-h-11 px-3 rounded border border-line" onClick={()=>nextRef.current()}>Next puzzle</button></div>}</div></div>}</div>);}
