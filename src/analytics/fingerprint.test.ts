import {expect,test} from 'vitest';import {fingerprint} from './fingerprint';
const s=(day:number,peakLevel:number)=>({id:String(day),mode:'daily',startedAt:`2026-12-${day}T10:00:00Z`,results:[{moduleId:'raven',accuracy:.75,medianRt:900,peakLevel,validTrials:50,trials:50}]}) as any;
test('needs three sessions, then reports shifts',()=>{
 expect(fingerprint([s(10,2),s(11,2)]).find(t=>t.m==='raven')!.level).toBeNull();
 const r=fingerprint([2,2,2,2,2,4,4,4,4,4].map((l,i)=>s(10+i,l))).find(t=>t.m==='raven')!;expect([r.level,r.shift]).toEqual([4,2]);});
