import {expect,test} from 'vitest';import {activity,briefing,completionLines,totals} from './daily';
const s=(at:Date,completed=true)=>({startedAt:at.toISOString(),activeMs:1000,completed,slots:['raven'],results:[{moduleId:'raven',validTrials:4,accuracy:.5,levelChanges:[]}]}) as any;
const now=new Date(2026,11,24,0,5);
test('local day grouping and totals',()=>{const list=[s(new Date(2026,11,23,23,59)),s(now,false),s(now,false)];
 expect(activity(now,list).slice(-2).map(d=>d.state)).toEqual(['done','partial']);expect(totals(list)).toMatchObject({days:2,completed:1,tasks:1});});
test('theme is stable within a day and rotates',()=>{const names=Array.from({length:6},(_,i)=>briefing(new Date(2026,11,1+i),[]).name);
 expect(new Set(names).size).toBe(6);expect(briefing(now,[])).toEqual(briefing(new Date(2026,11,24,23,0),[s(now)]));});
test('empty history and missing fields',()=>{expect(totals([]).days).toBe(0);expect(completionLines({completed:false,slots:[]} as any)).toHaveLength(2);});
