import {mulberry32,pick,randInt,type Rng} from '../../utilities/rng';
export type Color='red'|'blue'|'green'|'yellow';
export const COLORS:Color[]=['red','blue','green','yellow'];
export const HEX:Record<Color,string>={red:'#EF4444',blue:'#3B82F6',green:'#22C55E',yellow:'#EAB308'};
export const KEY_TO_COLOR:Record<string,Color>={d:'red',f:'blue',j:'green',k:'yellow'};
export const COLOR_KEY:Record<Color,string>={red:'D',blue:'F',green:'J',yellow:'K'};
export type Rule='ink'|'word';export type Cond='congruent'|'incongruent'|'neutral';
export interface Flank{t:string;ink:Color|null}
/** switched: null for the very first trial, else whether the rule changed since the previous trial. */
export interface STrial{rule:Rule;word:Color|null;ink:Color|null;cond:Cond;switched:boolean|null;answer:Color;flank:Flank[]}
export interface SState{rule:Rule;left:number;n:number}
const clamp=(l:number)=>Math.min(12,Math.max(1,Math.round(l)));
/** Level changes: response window, flanker complexity (none -> arrows -> conflicting words), and switch frequency. */
export const cfgFor=(l:number)=>{const L=clamp(l);
 return{windowMs:[3000,2500,2000,1700,1400,1200,1050,900,850,800,750,700][L-1]!,flank:(L>=3?'words':L>=2?'arrows':'none') as 'none'|'arrows'|'words',flankers:L>=9?6:4,runMin:L>=11?1:L>=7?2:L>=3?3:4,runMax:L>=11?2:L>=7?3:L>=5?4:5};};
export const initState=():SState=>({rule:'ink',left:0,n:0});
const other=(r:Rng,x:Color)=>{let v:Color;do{v=pick(r,COLORS);}while(v===x);return v;};
export function nextTrial(s:SState,level:number,r:Rng):{trial:STrial;state:SState}{
 const c=cfgFor(level);let rule=s.rule,left=s.left,switched:boolean|null=false;
 if(s.n===0){rule=r()<0.5?'ink':'word';left=randInt(r,c.runMin,c.runMax);switched=null;}
 else if(left<=0){rule=rule==='ink'?'word':'ink';left=randInt(r,c.runMin,c.runMax);switched=true;}
 const x=r(),cond:Cond=x<0.7?'incongruent':x<0.9?'congruent':'neutral';
 let word:Color|null,ink:Color|null;
 if(cond==='neutral'){const col=pick(r,COLORS);if(rule==='ink'){word=null;ink=col;}else{word=col;ink=null;}}
 else{word=pick(r,COLORS);ink=cond==='congruent'?word:other(r,word);}
 const flank:Flank[]=c.flank==='none'?[]:Array.from({length:c.flankers},()=>c.flank==='arrows'?{t:r()<0.5?'←':'→',ink:null}:{t:pick(r,COLORS).toUpperCase(),ink:pick(r,COLORS)});
 return{trial:{rule,word,ink,cond,switched,answer:(rule==='ink'?ink:word)!,flank},state:{rule,left:left-1,n:s.n+1}};}
export const seeded=(seed:number)=>mulberry32(seed);
