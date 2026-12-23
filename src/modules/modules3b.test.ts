import {describe,it,expect} from 'vitest';
import {cfgFor,initState,nextTrial,seeded,type STrial} from './stroop/logic';
import {bruteCount,generatePuzzle,holds,verifyPuzzle} from './logic/logic';
import {ATTRS,generatePuzzle as genRaven,verify} from './raven/logic';
describe('stroop',()=>{
 it('answers follow the rule, ~70% incongruent, runs of 3-5 for level 3',()=>{
  const r=seeded(11);let s=initState();const ts:STrial[]=[];
  for(let i=0;i<4000;i++){const o=nextTrial(s,3,r);s=o.state;ts.push(o.trial);}
  for(const t of ts)expect(t.answer).toBe(t.rule==='ink'?t.ink:t.word);
  const inc=ts.filter(t=>t.cond==='incongruent').length/ts.length;expect(inc).toBeGreaterThan(0.65);expect(inc).toBeLessThan(0.75);
  const runs:number[]=[];let n=1;for(let i=1;i<ts.length;i++){if(ts[i]!.rule===ts[i-1]!.rule)n++;else{runs.push(n);n=1;}}
  for(const x of runs){expect(x).toBeGreaterThanOrEqual(3);expect(x).toBeLessThanOrEqual(5);}
  ts.forEach((t,i)=>{if(i>0)expect(t.switched).toBe(t.rule!==ts[i-1]!.rule);else expect(t.switched).toBeNull();});
  expect(cfgFor(1).flank).toBe('none');expect(cfgFor(3).flank).toBe('words');});
});
describe('logic puzzles',()=>{
 it('are verified, consistent with the hidden solution, and unique (brute force for small sizes)',()=>{
  for(let l=1;l<=5;l++)for(let seed=1;seed<=12;seed++){const p=generatePuzzle(l,seed);
   expect(verifyPuzzle(p)).toBe(true);expect(p.clues.every(c=>holds(c,x=>p.solution[x.c]![x.i]!))).toBe(true);
   if(l<=2)expect(bruteCount(p,2)).toBe(1);}});
});
describe('raven',()=>{
 it('has one provably correct choice and the requested number of active rules',()=>{
  for(let l=1;l<=6;l++)for(let seed=1;seed<=60;seed++){const p=genRaven(l,seed);
   expect(verify(p)).toBe(true);expect(ATTRS.filter(a=>p.rules[a].kind!=='const')).toHaveLength(l);}});
});
