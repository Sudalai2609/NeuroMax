import {mulberry32,pick,randInt,shuffle,type Rng} from '../../utilities/rng';
/** Variable model: v(c,i) = anchor-category index paired with item i of category c (category 0 is the anchor, v(0,i)=i). */
export interface Ref{c:number;i:number}
export type Clue={t:'pair';a:Ref;b:Ref}|{t:'not';a:Ref;b:Ref}|{t:'neither';a:Ref;b:Ref;c:Ref}|{t:'if';a:Ref;b:Ref;c:Ref;d:Ref};
export interface Puzzle{seed:number;n:number;cats:number;catNames:string[];names:string[][];clues:Clue[];solution:number[][]}
export const SIZES:[number,number][]=[[3,3],[4,3],[5,4],[6,3],[6,4],[6,5],[7,4],[7,5]]; // [entities, categories] for levels 1..8
const CATS:[string,string[]][]=[['Person',['Ana','Ben','Cai','Dee','Eli','Fay','Gus']],['Pet',['Cat','Dog','Owl','Fox','Hen','Eel','Ram']],['Drink',['Tea','Milk','Juice','Cocoa','Soda','Water','Lassi']],['Sport',['Chess','Golf','Judo','Polo','Darts','Rowing','Kendo']],['Colour',['Red','Blue','Green','Pink','Gold','Grey','Teal']]];
const refsOf=(cl:Clue):Ref[]=>cl.t==='pair'||cl.t==='not'?[cl.a,cl.b]:cl.t==='neither'?[cl.a,cl.b,cl.c]:[cl.a,cl.b,cl.c,cl.d];
export const holds=(cl:Clue,v:(r:Ref)=>number):boolean=>cl.t==='pair'?v(cl.a)===v(cl.b):cl.t==='not'?v(cl.a)!==v(cl.b):cl.t==='neither'?v(cl.a)!==v(cl.c)&&v(cl.b)!==v(cl.c):v(cl.a)!==v(cl.b)||v(cl.c)!==v(cl.d);
const bits=(m:number,n:number)=>{const o:number[]=[];for(let k=0;k<n;k++)if((m>>k)&1)o.push(k);return o;};
const single=(m:number)=>m!==0&&(m&(m-1))===0;
function supported(cl:Clue,n:number,t:Ref,val:number,dom:number[][]):boolean{
 const us:Ref[]=[];for(const x of refsOf(cl))if(!us.some(u=>u.c===x.c&&u.i===x.i))us.push(x);
 const asg=new Map<number,number>(),k=(x:Ref)=>x.c*n+x.i;
 const rec=(idx:number):boolean=>{
  if(idx===us.length)return holds(cl,x=>asg.get(k(x))!);
  const u=us[idx]!,opts=u.c===t.c&&u.i===t.i?[val]:bits(dom[u.c]![u.i]!,n);
  for(const o of opts){if(u.c>0&&us.slice(0,idx).some(w=>w.c===u.c&&asg.get(k(w))===o))continue;asg.set(k(u),o);if(rec(idx+1))return true;}
  return false;};
 return rec(0);}
/** Sound constraint propagation (all-different, hidden singles, per-clue support). Never removes a value that is in a solution.
 * If it reduces every domain to one value, the puzzle is solvable by pure deduction (no guessing) and the solution is unique. */
export function propagate(n:number,cats:number,clues:Clue[]):number[][]|null{
 const full=(1<<n)-1,dom=Array.from({length:cats},(_,c)=>Array.from({length:n},(_,i)=>c===0?1<<i:full));
 for(let guard=0;guard<200;guard++){let ch=false;
  for(let c=1;c<cats;c++){const row=dom[c]!;
   for(let i=0;i<n;i++){const m=row[i]!;if(single(m))for(let j=0;j<n;j++)if(j!==i&&(row[j]!&m)){row[j]=row[j]!&~m;ch=true;}}
   for(let v=0;v<n;v++){const who:number[]=[];row.forEach((m,i)=>{if((m>>v)&1)who.push(i);});
    if(who.length===0)return null;
    if(who.length===1&&row[who[0]!]!==(1<<v)){row[who[0]!]=1<<v;ch=true;}}}
  for(const cl of clues)for(const t of refsOf(cl)){const cur=dom[t.c]![t.i]!;let nm=0;
   for(const val of bits(cur,n))if(supported(cl,n,t,val,dom))nm|=1<<val;
   if(nm!==cur){dom[t.c]![t.i]=nm;ch=true;}}
  if(dom.some(row=>row.some(m=>m===0)))return null;
  if(!ch)break;}
 return dom;}
export const isSolved=(d:number[][]|null)=>d!==null&&d.every(row=>row.every(single));
function randomClue(r:Rng,sol:number[][],n:number,cats:number):Clue|null{
 const v=(x:Ref)=>sol[x.c]![x.i]!,rr=():Ref=>({c:randInt(r,0,cats-1),i:randInt(r,0,n-1)});
 const kind=pick(r,['not','not','not','pair','pair','neither','neither','if','if'] as const);
 for(let k=0;k<100;k++){const a=rr(),b=rr();
  if(kind==='pair'||kind==='not'){if(a.c===b.c)continue;if((v(a)===v(b))!==(kind==='pair'))continue;return{t:kind,a,b};}
  if(kind==='neither'){const b2:Ref={c:a.c,i:randInt(r,0,n-1)},c=rr();if(b2.i===a.i||c.c===a.c)continue;if(v(a)===v(c)||v(b2)===v(c))continue;return{t:'neither',a,b:b2,c};}
  const c=rr(),d=rr();if(a.c===b.c||c.c===d.c)continue;if(v(a)!==v(b)||v(c)===v(d))continue;
  if(a.c===c.c&&a.i===c.i&&b.c===d.c&&b.i===d.i)continue;
  return{t:'if',a,b,c,d};}
 return null;}
/** Reverse generation: hidden solution -> true clues -> add until propagation solves it -> drop redundant clues. */
export function generatePuzzle(level:number,seed:number):Puzzle{
 const [n,cats]=SIZES[Math.min(8,Math.max(1,level))-1]!;
 for(let at=0;at<60;at++){const r=mulberry32(seed+at*104729);
  const idn=Array.from({length:n},(_,i)=>i),solution=[idn,...Array.from({length:cats-1},()=>shuffle(r,idn))];
  let clues:Clue[]=[],ok=false;
  for(let k=0;k<200&&!ok;k++){const c=randomClue(r,solution,n,cats);if(!c||clues.some(x=>JSON.stringify(x)===JSON.stringify(c)))continue;
   clues.push(c);ok=isSolved(propagate(n,cats,clues));}
  if(!ok)continue;
  for(let j=clues.length-1;j>=0;j--){const t=clues.filter((_,x)=>x!==j);if(isSolved(propagate(n,cats,t)))clues=t;}
  const names=CATS.slice(0,cats).map(([,l])=>shuffle(r,l).slice(0,n));
  return{seed,n,cats,catNames:CATS.slice(0,cats).map(([x])=>x),names,clues,solution};}
 if(level>1)return generatePuzzle(level-1,seed);
 throw new Error('logic puzzle generation failed');}
export function clueText(p:Puzzle,cl:Clue):string{const N=(x:Ref)=>p.names[x.c]![x.i]!;
 switch(cl.t){
  case 'pair':return `${N(cl.a)} is paired with ${N(cl.b)}.`;
  case 'not':return `${N(cl.a)} is not paired with ${N(cl.b)}.`;
  case 'neither':return `Neither ${N(cl.a)} nor ${N(cl.b)} is paired with ${N(cl.c)}.`;
  case 'if':return `If ${N(cl.a)} is paired with ${N(cl.b)}, then ${N(cl.c)} cannot be paired with ${N(cl.d)}.`;}}
export function explain(p:Puzzle):string[]{
 return Array.from({length:p.n},(_,i)=>`${p.names[0]![i]}: `+Array.from({length:p.cats-1},(_,k)=>{const c=k+1,j=p.solution[c]!.findIndex(a=>a===i);return p.names[c]![j]!;}).join(' · '));}
const perms=(a:number[]):number[][]=>a.length<=1?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
/** Independent exhaustive check (used in tests for small sizes): number of solutions, capped at `limit`. */
export function bruteCount(p:Puzzle,limit=2):number{
 const idp=Array.from({length:p.n},(_,i)=>i),ps=perms(idp),cur:number[][]=[idp];let count=0;
 const rec=(c:number)=>{if(count>=limit)return;if(c===p.cats){if(p.clues.every(cl=>holds(cl,x=>cur[x.c]![x.i]!)))count++;return;}
  for(const pm of ps){cur[c]=pm;rec(c+1);}};
 rec(1);return count;}
export function verifyPuzzle(p:Puzzle):boolean{
 const d=propagate(p.n,p.cats,p.clues);if(!isSolved(d))return false;
 return d!.every((row,c)=>row.every((m,i)=>m===1<<p.solution[c]![i]!))&&p.clues.every(cl=>holds(cl,x=>p.solution[x.c]![x.i]!));}
