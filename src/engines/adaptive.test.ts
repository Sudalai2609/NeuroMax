import {describe,expect,it} from 'vitest';
import {Adaptive} from './adaptive';import {MAX} from './levels';
import {generatePuzzle,verifyPuzzle} from '../modules/logic/logic';
import {generatePuzzle as raven,verify} from '../modules/raven/logic';
import {generateTrial,key} from '../modules/rotation/logic';
describe('adaptive',()=>{
 const feed=(a:Adaptive,n:number,ok:boolean)=>{for(let i=0;i<n;i++)a.record({ok,rt:500});return a.level;};
 it('needs two agreeing windows',()=>{const a=new Adaptive(3,9);expect(feed(a,8,true)).toBe(3);expect(feed(a,4,true)).toBe(4);});
 it('demotes and respects bounds',()=>{expect(feed(new Adaptive(3,9),12,false)).toBe(2);expect(feed(new Adaptive(9,9),40,true)).toBe(9);});
});
describe('high levels',()=>{
 it('stay solvable and deterministic',()=>{for(let s=1;s<=3;s++){
  for(let l=6;l<=MAX.logic;l++){const p=generatePuzzle(l,s);expect(verifyPuzzle(p)).toBe(true);}
  for(let l=7;l<=MAX.raven;l++){const p=raven(l,s);expect(verify(p)).toBe(true);expect(p.choices).toHaveLength(16);}
  for(let l=9;l<=MAX.rotation;l++){const t=generateTrial(l,s);expect(new Set(t.choices.map(key)).size).toBe(4);expect(generateTrial(l,s)).toEqual(t);}}});
});
