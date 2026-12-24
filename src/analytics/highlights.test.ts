import {expect,test} from 'vitest';import {highlights} from './highlights';
const s=(id:string,day:number,accuracy:number,peakLevel=2)=>({id,mode:'daily',startedAt:`2026-12-${day}T10:00:00Z`,results:[{moduleId:'raven',accuracy,peakLevel,medianRt:1000,validTrials:50,trials:50,levelChanges:[]}]}) as any;
test('compares only the same level',()=>{const a=s('a',20,.6),b=s('b',21,.8);
 expect(highlights(b,[a,b])[0]!.text).toContain('up 20 points');
 expect(highlights(s('c',22,.5,3),[a,b])).toEqual([expect.objectContaining({text:expect.stringContaining('new high')})]);
 expect(highlights(a,[a,b])[0]!.text).toContain('No comparable');});
