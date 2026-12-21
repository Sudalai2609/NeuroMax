import {describe,it,expect} from 'vitest';import {resultFrom} from './stats';import type {TrialRecord} from '../types';
const T=(o:Partial<TrialRecord>)=>({moduleId:'gonogo',level:1,valid:true,isCorrect:true,rtMs:300,...o}) as TrialRecord;
describe('resultFrom',()=>{it('excludes invalid trials from accuracy and RT',()=>{
 const r=resultFrom('gonogo',[T({}),T({isCorrect:false,rtMs:500}),T({valid:false,isCorrect:false,rtMs:50})],[],1);
 expect(r.accuracy).toBe(0.5);expect(r.medianRt).toBe(400);expect(r.validTrials).toBe(2);expect(r.trials).toBe(3);});});
