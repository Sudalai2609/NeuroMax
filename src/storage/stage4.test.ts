import {describe,it,expect} from 'vitest';
import {Staircase} from '../engines/staircase';import {moduleMetrics} from '../engines/metrics';import {updateProfile} from './stats';
import type {ModuleResult,TrialRecord} from '../types';
const T=(o:Partial<TrialRecord>)=>({sessionId:'s',moduleId:'gonogo',trial:1,level:1,stimulus:null,correct:null,response:null,isCorrect:true,onsetMs:1,responseMs:2,rtMs:300,valid:true,error:'none',...o}) as TrialRecord;
const R=(c:{from:number;to:number}[],peak:number)=>({moduleId:'nback',accuracy:null,medianRt:null,trials:1,validTrials:1,levelChanges:c.map((x,i)=>({atTrial:i,...x,reason:'t'})),peakLevel:peak}) as ModuleResult;
describe('staircase v2',()=>{
 it('tracks highest completed level and steps by one',()=>{const s=new Staircase({min:1,max:5,start:1});s.record(true);s.record(true);const c=s.record(true);
  expect(c?.to).toBe(2);expect(s.highest).toBe(1);expect(s.peak).toBe(2);});
 it('blocks a step up when rolling accuracy is poor despite a streak',()=>{const s=new Staircase({min:1,max:5,start:3,downErrors:99});
  for(const x of [false,false,false,true,true])s.record(x);expect(s.level).toBe(3);   // 5 trials, 3 correct streak not reached yet
  expect(s.record(true)).toBeNull();expect(s.level).toBe(3);});                      // streak 3 but accuracy 3/6=50% < 75%
});
describe('metrics',()=>{
 it('go/no-go',()=>{const g=(k:string,o:Partial<TrialRecord>)=>T({stimulus:{kind:k},...o});
  const m=moduleMetrics('gonogo',[g('go',{rtMs:300}),g('go',{rtMs:600}),g('go',{isCorrect:false,error:'omission',rtMs:null}),g('nogo',{rtMs:null}),
   g('nogo',{isCorrect:false,error:'commission',rtMs:250}),g('go',{valid:false,isCorrect:null,error:'anticipatory',rtMs:50})]);
  expect(m.medianGoRt).toBe(450);expect(m.lapses).toBe(1);expect(m.falseStarts).toBe(1);expect(m.commissionRate).toBe(0.5);expect(m.omissionRate).toBeCloseTo(1/3);});
 it('stroop switch cost needs >=5 matched trials per condition',()=>{
  const mk=(sw:boolean,rt:number)=>T({moduleId:'stroop',stimulus:{cond:'incongruent',switched:sw},rtMs:rt});
  const full=[...Array(5).fill(0).map(()=>mk(true,500)),...Array(5).fill(0).map(()=>mk(false,400))];
  expect(moduleMetrics('stroop',full).switchCost).toBeCloseTo(100);
  expect(moduleMetrics('stroop',full.slice(1)).switchCost).toBeNull();});
});
describe('profiles',()=>{
 it('keeps peak and highest completed across sessions and logs adjustments',()=>{
  const a=updateProfile(undefined,R([{from:2,to:3}],3),'s1','t1',2);
  expect(a.level).toBe(3);expect(a.peak).toBe(3);expect(a.highestCompleted).toBe(2);expect(a.adjustments).toHaveLength(1);
  const b=updateProfile(a,R([{from:3,to:2}],3),'s2','t2',2);
  expect(b.level).toBe(2);expect(b.peak).toBe(3);expect(b.highestCompleted).toBe(2);expect(b.adjustments).toHaveLength(2);
  const legacy=updateProfile({moduleId:'nback',level:4} as never,R([],4),'s3','t3',2);expect(legacy.level).toBe(4);expect(legacy.peak).toBe(4);});
});
