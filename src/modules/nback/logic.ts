import {mulberry32,pick,randInt,shuffle,type Rng} from '../../utilities/rng';
export const LETTERS=['C','H','K','L','Q','R','S','T'] as const;
export type Letter=string;
/** Classic is the original set. The others avoid the B/C/D/E/G/P/T/V/Z rhyme family. */
export const LETTER_SETS:Record<string,readonly string[]>={Classic:LETTERS,Distinct:['F','H','K','L','O','Q','R','Y'],Wide:['H','J','L','O','Q','R','W','X']};
export type Expect='visual'|'audio'|'both'|'neither';
/** expect===null marks the first N warm-up trials (no history yet): logged but unscored. */
export interface NTrial{pos:number;letter:Letter;expect:Expect|null}
const pickNot=<T>(r:Rng,a:readonly T[],x:T):T=>{let v:T;do{v=pick(r,a);}while(v===x);return v;};
const okRuns=(c:string[])=>{let t=0,n=0;for(const x of c){if(x==='none'){n++;t=0;}else{t++;n=0;}if(t>3||n>4)return false;}return true;};
/** 20 scored trials after N warm-ups: 2 dual, 4 visual-only, 4 audio-only, 10 non-targets
 * => 30% visual matches, 30% audio matches (each incl. the 10% dual). Target runs capped at 3 to limit predictability. */
export function generateBlock(n:number,seed:number,letters:readonly string[]=LETTERS):NTrial[]{
 const r=mulberry32(seed);let cats:string[]=[];
 for(let k=0;k<50;k++){cats=shuffle(r,[...Array(2).fill('both'),...Array(4).fill('visual'),...Array(4).fill('audio'),...Array(10).fill('none')]);if(okRuns(cats))break;}
 const out:NTrial[]=[];
 for(let i=0;i<n+20;i++){
  const c=i<n?null:cats[i-n]!,prev=i>=n?out[i-n]:undefined;
  const vm=c==='visual'||c==='both',am=c==='audio'||c==='both';
  const pos=prev?(vm?prev.pos:pickNot(r,[0,1,2,3,4,5,6,7,8],prev.pos)):randInt(r,0,8);
  const letter=prev?(am?prev.letter:pickNot(r,letters,prev.letter)):pick(r,letters);
  out.push({pos,letter,expect:c===null?null:c==='none'?'neither':(c as Expect)});}
 return out;}
const hasV=(x:Expect|null)=>x==='visual'||x==='both',hasA=(x:Expect|null)=>x==='audio'||x==='both';
/** Separate visual / audio accuracy; a missing response counts as incorrect on both. */
export function scoreBlock(ts:NTrial[],rs:(Expect|null)[]){
 let c=0,v=0,a=0,n=0;
 ts.forEach((t,i)=>{if(!t.expect)return;n++;const r=rs[i]??null;if(r===t.expect)c++;
  if(r!==null&&hasV(r)===hasV(t.expect))v++;if(r!==null&&hasA(r)===hasA(t.expect))a++;});
 return{n,combined:n?c/n:0,visual:n?v/n:0,audio:n?a/n:0};}
/** Two consecutive blocks must agree. */
export const nextLevel=(n:number,acc:number,prev:number|null)=>prev===null?n:acc>=0.8&&prev>=0.8?Math.min(16,n+1):acc<0.5&&prev<0.5?Math.max(1,n-1):n;
