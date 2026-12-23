import {describe,it,expect} from 'vitest';
import {rankAmong,records,tierOf,vsBaseline} from './classify';import {buildFeedback} from './feedback';import type {ModuleResult,SessionRecord,TrialRecord} from '../types';
const R=(m:ModuleResult['moduleId'],acc:number,rt:number,valid=30,extra:ModuleResult['extra']={}):ModuleResult=>({moduleId:m,accuracy:acc,medianRt:rt,trials:valid,validTrials:valid,levelChanges:[],peakLevel:2,extra});
const S=(id:string,iso:string,r:ModuleResult):SessionRecord=>({id,mode:'daily',startedAt:iso,slots:[r.moduleId],slotMs:1,activeMs:1,completed:true,interruptions:[],results:[r],device:null});
describe('tiers',()=>{
 it('uses standard bands and tougher gonogo bands',()=>{
  expect(['excellent','good','solid','developing','low']).toEqual([.92,.85,.75,.6,.4].map(a=>tierOf('nback',a)!.key));
  expect(tierOf('gonogo',.99)!.key).toBe('excellent');expect(tierOf('gonogo',.95)!.key).toBe('good');expect(tierOf('gonogo',.85)!.key).toBe('developing');expect(tierOf('nback',null)).toBeNull();});
});
describe('baseline',()=>{
 const h=[70,72,68,71,69];
 it('waits for 5 sessions then flags +-1 SD',()=>{expect(vsBaseline([70,71],80,true).state).toBe('building');
  expect(vsBaseline(h,80,true).state).toBe('above');expect(vsBaseline(h,70,true).state).toBe('within');expect(vsBaseline(h,60,true).state).toBe('below');
  expect(vsBaseline([300,310,290,305,295],250,false).state).toBe('above');});
 it('ranks against own history',()=>{expect(rankAmong(h,80,true)).toBe(1);expect(rankAmong(h,60,true)).toBe(0);expect(rankAmong([1,2],5,true)).toBeNull();});
});
describe('feedback',()=>{
 const prior=[['a','2026-12-10'],['b','2026-12-11'],['c','2026-12-12'],['d','2026-12-13'],['e','2026-12-14']].map(([i,d],k)=>S(i!,`${d}T10:00:00Z`,R('gonogo',0.94+k*0.001,300)));
 const cur=S('cur','2026-12-15T10:00:00Z',R('gonogo',0.99,250,40,{lapses:4,falseStarts:0,commissionRate:0.3,omissionRate:0}));
 const T=(o:Partial<TrialRecord>)=>({sessionId:'cur',moduleId:'gonogo',trial:1,level:1,stimulus:null,correct:null,response:null,isCorrect:true,onsetMs:1,responseMs:2,rtMs:300,valid:true,error:'none',...o}) as TrialRecord;
 it('classifies, compares to your baseline and explains',()=>{
  const f=buildFeedback(cur,[...prior,cur],[T({}),T({valid:false,isCorrect:null,error:'interrupted'}),T({input:'touch'}),T({input:'keyboard'})]);
  const m=f.modules[0]!;expect(m.tier!.key).toBe('excellent');expect(m.accBase.state).toBe('above');expect(m.rtBase.state).toBe('above');
  const t=m.insights.map(i=>i.text).join(' | ');expect(t).toContain('lapses');expect(t).toContain('No-Go');
  expect(f.quality.map(q=>q.text).join(' ')).toContain('invalid');expect(f.quality.map(q=>q.text).join(' ')).toContain('Keyboard and touch');});
 it('refuses to classify a session with too few valid trials',()=>{
  const small=S('x','2026-12-16T10:00:00Z',R('gonogo',1,200,3));const f=buildFeedback(small,[small],[]);
  expect(f.modules[0]!.tier).toBeNull();expect(f.modules[0]!.insights[0]!.text).toContain('too few');});
});
describe('records',()=>{
 it('summarises personal bests without using under-sampled sessions',()=>{
  const ss=[S('1','2026-12-10T10:00:00Z',R('nback',0.7,500)),S('2','2026-12-11T10:00:00Z',R('nback',0.9,450)),S('3','2026-12-12T10:00:00Z',R('nback',1,300,5))];
  const r=records(ss,'nback','training',Date.parse('2026-12-13T00:00:00Z'));expect(r.sessions).toBe(3);expect(r.bestAcc).toBeCloseTo(90);expect(r.fastestRt).toBe(450);expect(r.firstAcc).toBeCloseTo(70);expect(r.mean7).toBeCloseTo(80);});
});
