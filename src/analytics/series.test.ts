import {describe,it,expect} from 'vitest';import {rollingCompare,series} from './series';import type {ModuleResult,SessionRecord} from '../types';
const res=(acc:number,rt:number,valid=30):ModuleResult=>({moduleId:'gonogo',accuracy:acc,medianRt:rt,trials:valid,validTrials:valid,levelChanges:[],peakLevel:2,extra:{rtSd:50,omissions:1,commissions:2,wrongs:0}});
const S=(id:string,iso:string,r:ModuleResult,mode:SessionRecord['mode']='daily')=>({id,mode,startedAt:iso,slots:['gonogo'],slotMs:1,activeMs:1,completed:true,interruptions:[],results:[r],device:null}) as SessionRecord;
const NOW=Date.parse('2026-12-21T12:00:00Z');
describe('series',()=>{
 it('separates training/assessment, applies range, gaps insufficient samples',()=>{
  const ss=[S('a','2026-12-20T10:00:00Z',res(0.9,300)),S('b','2026-12-19T10:00:00Z',res(0.8,320,5)),S('c','2026-12-18T10:00:00Z',res(0.7,330),'assessment'),S('d','2026-11-01T10:00:00Z',res(0.6,340))];
  const r=series(ss,'gonogo',['medianRt','accuracy','peak','errorRate'],'7d','training',NOW);
  expect(r.pts).toHaveLength(2);expect(r.excluded).toBe(1);
  expect(r.pts[0]!.medianRt).toBeNull();expect(r.pts[0]!.peak).toBe(2);
  expect(r.pts[1]!.medianRt).toBe(300);expect(r.pts[1]!.accuracy).toBe(90);expect(r.pts[1]!.errorRate).toBe(10);
  expect(series(ss,'gonogo',['accuracy'],'all','training',NOW).pts).toHaveLength(3);
  expect(series(ss,'gonogo',['accuracy'],'all','assessment',NOW).pts).toHaveLength(1);});
});
describe('rollingCompare',()=>{
 const cur=S('cur','2026-12-21T09:00:00Z',res(0.85,310));
 it('averages the previous 7 days only, excluding the current session, and needs 3 sessions',()=>{
  const prior=[S('1','2026-12-20T09:00:00Z',res(0.8,300)),S('2','2026-12-19T09:00:00Z',res(0.9,320)),S('3','2026-12-18T09:00:00Z',res(0.7,340)),S('old','2026-12-10T09:00:00Z',res(0.1,900))];
  const c=rollingCompare([...prior,cur],cur,'gonogo','accuracy');expect(c.n).toBe(3);expect(c.avg).toBeCloseTo(80);expect(c.cur).toBeCloseTo(85);
  const few=rollingCompare([...prior.slice(0,2),cur],cur,'gonogo','accuracy');expect(few.n).toBe(2);expect(few.avg).toBeNull();});
});
