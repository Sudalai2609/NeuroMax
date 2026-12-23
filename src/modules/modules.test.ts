import {describe,it,expect} from 'vitest';
import {generateBlock,scoreBlock,type Expect} from './nback/logic';
import {apply,cfgFor,generateTrial,isConnected,key,TFS} from './rotation/logic';
describe('nback',()=>{
 it('block has the specified composition and consistent expectations',()=>{
  for(let n=1;n<=4;n++)for(let seed=1;seed<=40;seed++){
   const b=generateBlock(n,seed);expect(b).toHaveLength(20+n);
   const ex=b.map(t=>t.expect);
   expect(ex.filter(e=>e==='both')).toHaveLength(2);expect(ex.filter(e=>e==='visual')).toHaveLength(4);
   expect(ex.filter(e=>e==='audio')).toHaveLength(4);expect(ex.filter(e=>e==='neither')).toHaveLength(10);
   b.forEach((t,i)=>{if(i<n){expect(t.expect).toBeNull();return;}
    const p=b[i-n]!,v=t.pos===p.pos,a=t.letter===p.letter;
    expect(t.expect).toBe(v&&a?'both':v?'visual':a?'audio':'neither');});}});
 it('perfect and empty responses score as expected',()=>{
  const b=generateBlock(2,7),rs=b.map(t=>t.expect as Expect|null);
  expect(scoreBlock(b,rs).combined).toBe(1);const e=scoreBlock(b,b.map(()=>null));expect(e.combined).toBe(0);expect(e.visual).toBe(0);});
});
describe('rotation',()=>{
 it('every trial has exactly one correct, unique, connected choice',()=>{
  for(let l=1;l<=8;l++)for(let seed=1;seed<=30;seed++){
   const t=generateTrial(l,seed);expect(t.choices).toHaveLength(4);
   expect(new Set(t.choices.map(key)).size).toBe(4);
   expect(t.choices.filter(c=>key(c)===key(apply(t.original,t.tf)))).toHaveLength(1);
   expect(key(t.choices[t.answer]!)).toBe(key(apply(t.original,t.tf)));
   expect(t.choices.every(isConnected)).toBe(true);expect(t.original.length).toBe(cfgFor(l).size);
   for(const f of TFS)expect(key(apply(t.original,f))).not.toBe(key(t.original));}});
 it('rotating 4 times returns the original',()=>{const t=generateTrial(3,5);
  expect(key(apply(apply(apply(apply(t.original,'rot90'),'rot90'),'rot90'),'rot90'))).toBe(key(t.original));});
});
