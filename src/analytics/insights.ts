import type {ModuleId,SessionRecord} from '../types';import {history} from './series';
export const median=(v:number[])=>{if(!v.length)return null;const s=[...v].sort((a,b)=>a-b),h=s.length>>1;return s.length%2?s[h]!:(s[h-1]!+s[h]!)/2;};
/** The module whose latest accuracy is furthest (over 1 SD) below its own earlier mean; needs 5 earlier sessions. */
export function weakSpot(sessions:SessionRecord[],mods:ModuleId[]):ModuleId|null{
 let worst:ModuleId|null=null,low=-1;
 for(const m of mods){const h=history(sessions,m,'accuracy'),cur=h.pop();if(cur===undefined||h.length<5)continue;
  const mean=h.reduce((a,b)=>a+b,0)/h.length,sd=Math.sqrt(h.reduce((a,b)=>a+(b-mean)**2,0)/(h.length-1)),z=sd?(cur-mean)/sd:0;
  if(z<low){low=z;worst=m;}}
 return worst;}
